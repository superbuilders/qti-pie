/**
 * The test runtime's result relations on a migrated database, under a composition that registers
 * rubric-score's grader (`#ledger/test/result-level.ts`), every answer, end and evaluation graded
 * in TypeScript in its own write (`#ledger/test/graded-calls.ts`: the clocked read, the pure grade
 * of `@qti-pie/processing`, and one graded write), each held to a decision table written apart from
 * the code. It runs on the run's result database, where the ledger's global setup generates and
 * installs the composition (`#ledger/test/result-install.ts`).
 *
 * An AI-graded essay ({@link essaySpace}): its answer graded pending on its draws' evaluations
 * (`ApplicationDemand`, `PendingApplication`), each draw's reply recorded by the evaluator's write,
 * which completes the grade in the same statement once nothing waits, and a decline, which is no
 * input, leaving the attempt pending (2026-11-26).
 *
 * A test's responses (`startTest`, `saveTestItem`, `suspendTest`, and the end), held to their table
 * ({@link responseExpectedOf}): a save lies inside a candidate session, so one before the sitting's
 * first, after its suspension or after its end is refused by "Inside a candidate session" (QTI
 * 3.0.1 §2.2.1); and a save in a timed part, the candidate on screen from the entry, arrives, by
 * the database's stamp, by the part's run-out and the in-flight grace past it, so one arriving past
 * the grace is refused by "Response in time", unless the test allows late submission (Table 7.40.3,
 * `allow-late-submission`), whatever the browser's reading of when it was given says, a reading a
 * day ahead of the stamp included, which no law holds to it (`BrowserReading`). Every program reads
 * back its sitting's standing, which the table holds after each move. And the latest save admitted
 * is what the end submits: a save superseding an in-time one before the deadline or up to the
 * in-flight grace past it, its last microsecond included, is submitted, and one past it is refused,
 * so the in-time one is ({@link supersedeExpectedOf}). And a two-part timed test's part clocks,
 * over every schedule of beacons, pauses and ends, read as every application reads them
 * (`partClockOf`) and by their definition (`OnScreenTime`, `OnScreenRunOut`), are the reference's
 * ({@link referenceClockOf}): the presence windows cut to each part's span, its run-out where that
 * reaches its limit, and an end at or after the run-out the end by time; and a timed part's
 * responses and presentations past its run-out and the in-flight grace are refused
 * ({@link holdTimeLimit}).
 *
 * And a sitting's presence windows (`beaconTest`, served on the database's clock), held to their
 * table ({@link windowExpectedOf}): a beacon within 3 s of the sitting's latest window grows it,
 * one past the grace or in a later candidate session opens a window of its own, a window at a taken
 * ordinal is refused by Presence's key and one over the window before it by "Windows in turn", and
 * a question visit is credited from the first sign to the last, cut at a suspension and never
 * charged a closed tab's tail (`PresentTime`, `LastPresence`). And any run of up to twelve
 * beacons, in order or not, across a UTC midnight or not, leaves the windows, the visit's present
 * time by day and the last sign a serial reference gives, a beacon out of order adding nothing
 * ({@link windowsOfSigns}, {@link creditByDayOf}).
 *
 * Each family whose verdict turns on time (the responses, the supersedes, the presences, the
 * windows and the beacon runs) runs over a moved clock (`#ledger/test/result-clock.ts`): its case
 * states the instant of every call, each stamp and each reading of the database's clock, so no
 * real time between its statements, however loaded the machine, moves a verdict, and no case
 * sleeps. Every other family runs the statements `grizzle generate` compiled, the ones an
 * application runs.
 *
 * And a test's item-session controls (the graded presentation `present`, `saveTestItem`, an answer,
 * and the end), held to their rule ({@link controlsExpectedOf}) over each member's own run of
 * moves, the runs interleaved: validate-responses and max-attempts 0 are delivered on an individual
 * part's item ref alone ("only applicable when the item is in a qti-test-part with individual
 * submission mode", Table 7.19.7), never on a simultaneous part's ref or a part's own control; a
 * validated member refuses its candidate's invalid answer, and nothing else is held to it (no other
 * member's answer, no save, no presentation, not the end, §2.2.4); an unlimited member takes an
 * attempt after each (Table 7.19.1); and the end submits, unvalidated, every presented member whose
 * attempt is in progress, and none never presented (Tables 7.19.6, 5.115).
 *
 * And a simultaneous part's shown members (the graded presentation, `saveTestItem`, the end), held
 * to their rule ({@link shownExpectedOf}) over every run of up to three moves: a save of a member
 * never presented is refused by "Shown before saved" and stores nothing (§2.2.1, §2.3), the end
 * submits every presented member from its latest save or at its defaults and none never presented,
 * each attempt graded in the end's own write, so the sitting is final at its end.
 *
 * And a shuffling section's sittings (`takeSitting`, `startFirstTest`, `resumeLastTest`,
 * the graded `present`, `suspendTest`),
 * held to the order plate's keyed digest gives ({@link shuffledOrderOf}): a section whose
 * qti-ordering shuffles presents its members in ascending HMAC-SHA-256 under its sitting's
 * decision seed over "ordering", the package and the item ref (§5.98.1, "causes the order of the
 * child elements to be randomized"), its start at the first of them, a member ahead of its turn
 * refused by "Linear in order" and one behind it by "Linear never back", a resumption at the
 * member its candidate left, and two sittings of the test under two seeds in two orders; the same
 * order among other members (a member before, two shuffling sections, one inside an unshuffled
 * section, a member after), in a nonlinear part, an individual part, and an ordering written with
 * whitespace and a comment over refs fixed false; and a shuffling section that holds a section, a
 * fixed item ref, or an ordering's extension element of any namespace is no test this runtime
 * delivers.
 *
 * And a sitting's entries (`startTest` and `resumeTest` at a named member, `startFirstTest` at its
 * first, `resumeLastTest` where its candidate left it, `suspendTest`, `saveTestItem`), every walk
 * of up to three entries of each entry test held to their rule ({@link entryExpectedOf}): an entry
 * presents the member it names, the last presented or else the first for a resumed one, any in a
 * nonlinear part, and in a linear part only one whose every member before it was presented
 * ("Linear in order"), and in an individual one the one the candidate is on at a resumption ("In
 * turn", moving on submitting only there); a name of no member enters nothing; and a save of the
 * member entered at is accepted.
 */
import { allOf, assertThat, isSortedBy, multisetOf } from "@bjornpagen/testing/matcher";
import type { SittingKeyValue } from "#ledger/keys.ts";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { aimed, drawn as drawnBy, exhaust, explore } from "@bjornpagen/testing/explore";
import { required, requiredInSpace } from "@bjornpagen/testing/features";
import type { Gen } from "@bjornpagen/testing/gen";
import {
  array,
  boolean,
  constant,
  element,
  int,
  map,
  oneOf,
  shuffled,
  weighted,
} from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { createHash, createHmac } from "node:crypto";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import {
  Array as Arr,
  Duration,
  Effect,
  FileSystem,
  Formatter,
  Layer,
  Option,
  Order,
  Ref,
  Result,
  Schema,
} from "effect";
import { toReplyScore } from "#ledger/evaluations.ts";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import { operatorTagPrefix } from "#ledger/registry/operators.ts";
import {
  openServedItem,
  openTestRubrics,
  reviewShowsOf,
  sessionFactsOf,
} from "#ledger/served-item.ts";
import type { ReviewShows, ServedRubric, SessionControl } from "#ledger/served-item.ts";
import { saveSitting } from "#ledger/grading/save.ts";
import { gradedCalls, saveAnchorOf, storedProgramsOf } from "#ledger/test/graded-calls.ts";
import { endPartGraded } from "#ledger/grading/end.ts";
import { rowsOf as cellRowsOf, valuesOf } from "#ledger/value-cells.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import type { QtiSingle } from "#ledger/scalars.ts";
import type { PartFloor, PartLimit, PartStanding } from "#ledger/part-clock.ts";
import { toBrowserReading } from "#ledger/sittings.ts";
import { inFlightGraceMicros, presenceGraceMicros } from "#ledger/delivery.ts";
import { TestingTimeAllowance } from "@qti-pie/afa-pnp/model.ts";
import { Seconds, maxTimeWithAdditionalTime } from "@qti-pie/afa-pnp/time.ts";
import type { LedgerLawName } from "#ledger/laws.ts";
import {
  MovedSuite,
  movedSuiteLayer,
  onMovedClock,
  onOwnSession,
} from "#ledger/test/result-clock.ts";
import {
  measuredLayerOf,
  onSuiteSession,
  publishedOf,
  SuiteLogin,
  suiteLayerOf,
} from "#ledger/test/result-suite.ts";
import type { ResultFile } from "#ledger/test/result-suite.ts";
import { callTuplesOf, clockGuardsOf, scannedRowsOf } from "#ledger/test/scanned-rows.ts";
import type { Reads } from "#ledger/test/scanned-rows.ts";
import { grader, ResultLevel, rubricUse } from "#ledger/test/result-level.ts";
import { framePage } from "@qti-pie/plate/ui/pci-frame";
import { Digest as DigestService } from "effect/crypto";
import { StoredName } from "@qti-pie/pantry/qti/limits.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { previewSeed } from "@qti-pie/plate";

/**
 * How long one case of any search here may run before it is stopped and reported, the suite's one
 * guard on time: a write or a read that runs past it is hung, whatever the machine's load.
 */
const caseHang = Duration.minutes(2);

/**
 * The most cases any search of the suite runs: the beacon stream's coverage bound, above every
 * exhaustive space's size.
 */
const mostCases = 128;

const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

const PACKAGE = StoredName.make("ledger-result-proof");

const SHORT = "items/short.xml";

const OTHER = "items/other.xml";

const UNTIMED_TEST = "untimed.xml";

const TIMED_TEST = "timed.xml";

const LATE_TEST = "late.xml";

/**
 * A test of one part whose root states a `max-time` of 0, a limit of no time, which this runtime
 * does not deliver (spec reading `max-time-zero`).
 */
const ZERO_TEST = "zero.xml";

/**
 * The extended-text items under a word minimum, each its own document: the validated, unlimited
 * member's, the unvalidated member's and the validated member's of one attempt.
 */
const ESSAY_MIN = "items/essay-min.xml";

const MEMBER_MIN = "items/member-min.xml";

const DRAFT_MIN = "items/draft-min.xml";

/**
 * The test of item-session controls: one individual, nonlinear part, its members
 * {@link MEMBER_REF}, {@link ESSAY_REF}, {@link DRAFT_REF} and {@link SAVED}.
 */
const CONTROLS_TEST = "controls.xml";

/**
 * Tests whose item-session controls this runtime does not deliver: validate-responses and
 * max-attempts 0 on a simultaneous part's item ref, and validate-responses on an individual part's
 * own control.
 */
const SIMULTANEOUS_VALIDATED_TEST = "simultaneous-validated.xml";

const SIMULTANEOUS_UNLIMITED_TEST = "simultaneous-unlimited.xml";

const PART_VALIDATED_TEST = "part-validated.xml";

/**
 * The test of inherited item-session controls ({@link showingTestXml}), its members' settings
 * stated at its part, its sections and its item refs.
 */
const SHOWING_TEST = "showing.xml";

/**
 * The test of shown members ({@link shownTestXml}): one simultaneous, nonlinear part.
 */
const SHOWN_TEST = "shown.xml";

/**
 * The tests of linear navigation ({@link linearTestXmlOf}): one linear part, individual or
 * simultaneous.
 */
const LINEAR_TEST = "linear.xml";

const LINEAR_TOGETHER_TEST = "linear-together.xml";

/**
 * The test of a shuffling section ({@link shuffledTestXml}): one linear, simultaneous part whose
 * one section's qti-ordering shuffles its six item refs ({@link shuffledMembers}).
 */
const SHUFFLED_TEST = "shuffled.xml";

/**
 * The shuffled test's members as one individual part takes them ({@link shuffledTestXml},
 * FastMath's shape): one linear, individual part whose one section shuffles the same six item
 * refs.
 */
const SHUFFLED_INDIVIDUAL_TEST = "shuffled-individual.xml";

/**
 * The tests of shuffling sections among other members ({@link mixedTestXmlOf}): one linear and one
 * nonlinear simultaneous part over {@link mixedMembers}.
 */
const SHUFFLED_MIXED_TEST = "shuffled-mixed.xml";

const SHUFFLED_FREE_TEST = "shuffled-free.xml";

/**
 * The test of a shuffle written loosely ({@link shuffledLooseTestXml}): whitespace and a comment
 * inside its ordering, and each item ref writing `fixed="false"`, QTI's default (§5.6.3).
 */
const SHUFFLED_LOOSE_TEST = "shuffled-loose.xml";

/**
 * Tests of a shuffling section this runtime does not deliver: one that holds a section, one whose
 * item ref is fixed, one whose ordering holds an extension element of another namespace, and one
 * whose ordering holds QTI's own HTML `span`, which pantry reads as its declaration, no foreign
 * element (§5.98.1, §5.98.3, docs/spec-readings.md reading `ordering-extension-slot`).
 */
const SHUFFLED_NESTED_TEST = "shuffled-nested.xml";

const SHUFFLED_FIXED_TEST = "shuffled-fixed.xml";

const SHUFFLED_EXTENDED_TEST = "shuffled-extended.xml";

const SHUFFLED_MARKUP_TEST = "shuffled-markup.xml";

/**
 * The tests of test and part rubric, reading `test-rubric-on-entry`: two this runtime delivers and
 * serves ({@link rubricTestXml}, {@link rubricScorerRootTestXml}), a section's rubric block and a
 * printed variable in a part's, which it does not ({@link rubricSectionTestXmlOf},
 * {@link rubricPrintedTestXmlOf}), and each of those two's twin, the same test without the one
 * construct, which it delivers.
 */
const RUBRIC_TEST = "rubric.xml";

const RUBRIC_SCORER_ROOT_TEST = "rubric-scorer-root.xml";

const RUBRIC_ROOT_ONLY_TEST = "rubric-root-only.xml";

const RUBRIC_OTHER_VIEWS_TEST = "rubric-other-views.xml";

const RUBRIC_SECTION_TEST = "rubric-section.xml";

const RUBRIC_SECTION_TWIN = "rubric-section-twin.xml";

const RUBRIC_PRINTED_TEST = "rubric-printed.xml";

const RUBRIC_PRINTED_TWIN = "rubric-printed-twin.xml";

/**
 * The files the rubric test's root block shows: a picture the media policy serves (`.png`) and one
 * it withholds (`.bmp`), each with its bytes.
 */
const RUBRIC_PICTURE = "images/rule.png";

const RUBRIC_WITHHELD = "images/rule.bmp";

const rubricFiles: ReadonlyMap<string, string> = new Map([
  [RUBRIC_PICTURE, "the rule's picture"],
  [RUBRIC_WITHHELD, "the rule's old picture"],
]);

/**
 * The AI-graded essay's document ({@link essayXml}), and its tests: an individual part's, where an
 * answer grades it, and a simultaneous part's, where the end does.
 */
const ESSAY = "items/essay.xml";

const ESSAY_ANSWERED_TEST = "essay-answered.xml";

const ESSAY_ENDED_TEST = "essay-ended.xml";

/**
 * The essay's item ref, its item's own identifier.
 */
const ESSAY_ITEM = "essay";

/**
 * The essay's MAXSCORE default, every draw's `maximum` operand.
 */
const essayMaximum = 2;

/**
 * The essay's rubric group: the `id` of its scorer rubric block, which both draws name.
 */
const RUBRIC = "RUBRIC";

/**
 * `rubric-score`'s definition, the registered class every draw applies.
 */
const rubricScore = "tag:superbuilders.school,2026:qti/custom-operator/rubric-score";

/**
 * A draw of the essay: its `DRAW_n` record set to `rubric-score` over the response, the rubric
 * group, MAXSCORE's default and the draw's number.
 *
 * @param n - The draw's number.
 */
const draw = (n: number) =>
  `<qti-set-outcome-value identifier="DRAW_${String(n)}"><qti-custom-operator class="rubric-score" definition="${rubricScore}"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">${RUBRIC}</qti-base-value><qti-default identifier="MAXSCORE"/><qti-base-value base-type="integer">${String(n)}</qti-base-value></qti-custom-operator></qti-set-outcome-value>`;

/**
 * The AI-graded essay: an extended-text response its own rule scores 0 where it is blank, else the
 * greater of two `rubric-score` draws, SCORE against MAXSCORE 2.
 */
const essayXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${ESSAY_ITEM}" title="${ESSAY_ITEM}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>${String(essayMaximum)}</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="DRAW_1" cardinality="record" view="author"/><qti-outcome-declaration identifier="DRAW_2" cardinality="record" view="author"/><qti-item-body><qti-rubric-block use="${rubricUse}" view="scorer" id="${RUBRIC}"><qti-content-body><p>Award 2 for a force named with its direction.</p></qti-content-body></qti-rubric-block><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-is-null><qti-custom-operator class="normalize-space" definition="${operatorTagPrefix}normalize-space"><qti-custom-operator class="markup-text" definition="${operatorTagPrefix}markup-text"><qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-custom-operator></qti-is-null><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else>${draw(1)}${draw(2)}<qti-set-outcome-value identifier="SCORE"><qti-max><qti-multiple><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_1"/></qti-field-value><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_2"/></qti-field-value></qti-multiple></qti-max></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;

/**
 * The open essay's document ({@link openXml}).
 */
const OPEN = "items/open.xml";

/**
 * The item ref the shown test names its open essay by, and that item's own identifier.
 */
const OPEN_REF = "open";

/**
 * The item ref a test names its first member by, the one its start presents, and that item's own
 * identifier: QTI holds a ref's identifier to its item's (information model §4.1.1, pantry's "Item
 * ref identifier").
 */
const MEMBER = "member";

/**
 * The item ref a test names its second member by, and that item's own identifier, which a response
 * case enters at and then saves: a save of it after its part's end, which closed it ("Closed with
 * its part"), finds no open item session and writes nothing; and a save before the first candidate
 * session is
 * of a member never presented, which "Shown before saved" refuses too.
 */
const SAVED = "saved";

/**
 * The item ref of the controls test's first member, the one its start presents, under no control of
 * its own, and that item's own identifier.
 */
const MEMBER_REF = "member-min";

/**
 * The item ref of the controls test's essay, `max-attempts` 0 and `validate-responses` true on its
 * own item-session control, and that item's own identifier.
 */
const ESSAY_REF = "essay-min";

/**
 * The item ref of the controls test's draft, `validate-responses` true on its own item-session
 * control under QTI's default `max-attempts`, 1, and that item's own identifier.
 */
const DRAFT_REF = "draft-min";

/**
 * A text entry's declarations and scoring: its response, correct at `yes`, scored by
 * `match_correct`, as every item that scores a response declares its scoring (processing's
 * `no-response-processing`, QTI 3.0.1 §5.113, reading `declared-maximum`).
 */
const textEntryScoring = `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>yes</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`;

/**
 * A text entry's response processing ({@link textEntryScoring}).
 */
const textEntryProcessing = `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>`;

/**
 * A text entry, which a save records and its scoring grades: each test's members.
 *
 * @param identifier - The item's identifier.
 */
const textEntryXml = (identifier: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en">
${textEntryScoring}<qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body>${textEntryProcessing}
</qti-assessment-item>`;

/**
 * The word minimum every extended-text item of the controls test states as its `pattern-mask`, an
 * XML Schema regular expression, which matches the whole string: three words or more.
 */
const wordMinimum = String.raw`\s*\S+(\s+\S+){2,}\s*`;

/**
 * An extended-text item under {@link wordMinimum}, which nothing processes.
 *
 * @param identifier - The item's identifier.
 */
const minimumXml = (identifier: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE" pattern-mask="${wordMinimum}"/></qti-item-body>
</qti-assessment-item>`;

/**
 * The open essay: an extended-text response with a SCORE no response processing of its own sets,
 * so its attempt is processed with every outcome at its default.
 */
const openXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${OPEN_REF}" title="${OPEN_REF}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body>
</qti-assessment-item>`;

/**
 * A test of one part, its item refs' markup `refs`, under the part's own item-session control
 * `control`, none where it is empty.
 *
 * @param identifier - The test's identifier.
 * @param submission - The part's submission mode.
 * @param control - The part's own `qti-item-session-control`, or nothing.
 * @param refs - The section's item refs.
 */
const controlledTestXml = (
  identifier: string,
  submission: "individual" | "simultaneous",
  control: string,
  refs: string,
) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="${submission}">${control}<qti-assessment-section identifier="section" title="section" visible="true">${refs}</qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

/**
 * An item ref, under its own item-session control `control`, none where it is empty.
 *
 * @param identifier - The ref's identifier.
 * @param href - The item's document.
 * @param control - Its own `qti-item-session-control`, or nothing.
 */
const refXml = (identifier: string, href: string, control: string) =>
  control === ""
    ? `<qti-assessment-item-ref identifier="${identifier}" href="${href}"/>`
    : `<qti-assessment-item-ref identifier="${identifier}" href="${href}">${control}</qti-assessment-item-ref>`;

/**
 * The controls test's members, in order, each with its document and its own control.
 */
const controlsMembers = [
  { control: "", path: MEMBER_MIN, ref: MEMBER_REF },
  {
    control: '<qti-item-session-control max-attempts="0" validate-responses="true"/>',
    path: ESSAY_MIN,
    ref: ESSAY_REF,
  },
  {
    control: '<qti-item-session-control validate-responses="true"/>',
    path: DRAFT_MIN,
    ref: DRAFT_REF,
  },
  { control: "", path: OTHER, ref: SAVED },
] as const;

/**
 * The tests of item-session controls, each with its documents: the controls test, which this
 * runtime delivers, and three it does not.
 */
const controlTests = [
  [
    CONTROLS_TEST,
    controlledTestXml(
      "controls",
      "individual",
      "",
      controlsMembers.map(({ control, path, ref }) => refXml(ref, path, control)).join(""),
    ),
  ],
  [
    SIMULTANEOUS_VALIDATED_TEST,
    controlledTestXml(
      "simultaneous-validated",
      "simultaneous",
      "",
      refXml(ESSAY_REF, ESSAY_MIN, '<qti-item-session-control validate-responses="true"/>'),
    ),
  ],
  [
    SIMULTANEOUS_UNLIMITED_TEST,
    controlledTestXml(
      "simultaneous-unlimited",
      "simultaneous",
      "",
      refXml(ESSAY_REF, ESSAY_MIN, '<qti-item-session-control max-attempts="0"/>'),
    ),
  ],
  [
    PART_VALIDATED_TEST,
    controlledTestXml(
      "part-validated",
      "individual",
      '<qti-item-session-control validate-responses="true"/>',
      refXml(ESSAY_REF, ESSAY_MIN, ""),
    ),
  ],
] as const;

/**
 * A test rubric block for the views `view` names, its content one paragraph.
 *
 * @param view - The block's `view`.
 * @param text - Its paragraph's content.
 */
const rubricXml = (view: string, text: string) =>
  `<qti-rubric-block view="${view}" use="instructions"><qti-content-body><p>${text}</p></qti-content-body></qti-rubric-block>`;

/**
 * A nonlinear, simultaneous part of a test of rubric, its rubric blocks then one section of one
 * member.
 *
 * @param identifier - The part's identifier, its section's that with an `S` before it.
 * @param rubric - Its rubric blocks.
 * @param ref - Its member's item ref, its item's identifier.
 * @param href - Its member's item's document.
 */
const rubricPartXml = (identifier: string, rubric: string, ref: string, href: string) =>
  `<qti-test-part identifier="${identifier}" navigation-mode="nonlinear" submission-mode="simultaneous">${rubric}<qti-assessment-section identifier="S${identifier}" title="S${identifier}" visible="true">${refXml(ref, href, "")}</qti-assessment-section></qti-test-part>`;

/**
 * The test of test and part rubric: three parts whose identifiers run against document order, Z,
 * M then A, so document order is no order of their names. The test holds a candidate's block
 * showing {@link RUBRIC_PICTURE} and {@link RUBRIC_WITHHELD}; Z two candidate's blocks and a
 * scorer's between them; M a proctor's alone; A one for the candidate and the tutor. So the
 * candidate is shown, on entering each structure, the test's block, Z's two and A's
 * (implementation guide §4.6.1, "as indicated by the rubric block’s "view" attribute"), and on
 * entering M nothing.
 */
const rubricTestXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="rubric" title="rubric">${rubricXml("candidate", `The test's rules. <img src="${RUBRIC_PICTURE}" alt="the rule"/><img src="${RUBRIC_WITHHELD}" alt="the old rule"/>`)}${rubricPartXml("Z", `${rubricXml("candidate", "The first part.")}${rubricXml("scorer", "The first part's scoring.")}${rubricXml("candidate", "The first part, again.")}`, MEMBER, SHORT)}${rubricPartXml("M", rubricXml("proctor", "The break."), SAVED, OTHER)}${rubricPartXml("A", rubricXml("candidate tutor", "The third part."), MEMBER_REF, MEMBER_MIN)}
</qti-assessment-test>`;

/**
 * A test whose root holds a scorer's block alone and whose two parts, B then C, each a
 * candidate's: the test shows the candidate no block of its own.
 */
const rubricScorerRootTestXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="rubric-scorer-root" title="rubric-scorer-root">${rubricXml("scorer", "The test's scoring.")}${rubricPartXml("B", rubricXml("candidate", "The first part."), MEMBER, SHORT)}${rubricPartXml("C", rubricXml("candidate", "The second part."), SAVED, OTHER)}
</qti-assessment-test>`;

/**
 * A test whose root alone holds a candidate's block, its two parts none: the test's own block is
 * the only rubric it shows the candidate.
 */
const rubricRootOnlyTestXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="rubric-root-only" title="rubric-root-only">${rubricXml("candidate", "The test's rules.")}${rubricPartXml("B", "", MEMBER, SHORT)}${rubricPartXml("C", "", SAVED, OTHER)}
</qti-assessment-test>`;

/**
 * A test whose blocks are all for other views, its root's the scorer's and its part's the
 * proctor's: it shows the candidate no rubric.
 */
const rubricOtherViewsTestXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="rubric-other-views" title="rubric-other-views">${rubricXml("scorer", "The test's scoring.")}${rubricPartXml("B", rubricXml("proctor", "The break."), MEMBER, SHORT)}
</qti-assessment-test>`;

/**
 * A test whose one section holds `rubric`: a candidate's block, which no page shows, or, in its
 * twin, nothing, a test that shows the candidate no rubric at all.
 *
 * @param identifier - The test's identifier.
 * @param rubric - The section's rubric blocks.
 */
const rubricSectionTestXmlOf = (identifier: string, rubric: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="simultaneous"><qti-assessment-section identifier="section" title="section" visible="true">${rubric}${refXml(MEMBER, SHORT, "")}</qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

/**
 * A test whose one part's candidate rubric block ends in `printed`: the block's own printed
 * variable of the test's SCORE, a reader of a test outcome during the test, or, in its twin,
 * nothing.
 *
 * @param identifier - The test's identifier.
 * @param printed - The block's last child.
 */
const rubricPrintedTestXmlOf = (identifier: string, printed: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>${rubricPartXml("part", `<qti-rubric-block view="candidate"><qti-content-body><p>Your score so far:</p></qti-content-body>${printed}</qti-rubric-block>`, MEMBER, SHORT)}
</qti-assessment-test>`;

/**
 * The test of inherited item-session controls: one individual, nonlinear part, whose own control
 * states max-attempts 1 and show-solution true; in it an outer section, whose control states
 * show-feedback true, holding {@link MEMBER}, whose own control states show-feedback and
 * show-solution false, then {@link SAVED}, under no control of its own, then an inner section,
 * whose control states show-feedback and allow-review false, holding {@link MEMBER_REF}, under
 * none, and {@link DRAFT_REF}, whose own states max-attempts 0. Each setting in force is the
 * nearest scope's that writes it (§7.19), so MEMBER is shown by its own, SAVED by the outer
 * section's feedback and the part's solution, MEMBER_REF by the inner section's feedback over the
 * outer's, and no review once its one attempt is made, and DRAFT_REF takes an attempt after each.
 */
const showingTestXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="showing" title="showing"><qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="individual"><qti-item-session-control max-attempts="1" show-solution="true"/><qti-assessment-section identifier="outer" title="outer" visible="true"><qti-item-session-control show-feedback="true"/>${refXml(MEMBER, SHORT, '<qti-item-session-control show-feedback="false" show-solution="false"/>')}${refXml(SAVED, OTHER, "")}<qti-assessment-section identifier="inner" title="inner" visible="true"><qti-item-session-control show-feedback="false" allow-review="false"/>${refXml(MEMBER_REF, MEMBER_MIN, "")}${refXml(DRAFT_REF, DRAFT_MIN, '<qti-item-session-control max-attempts="0"/>')}</qti-assessment-section></qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

/**
 * A test of linear navigation: one linear part of two text entries, {@link MEMBER} first, then
 * {@link SAVED}.
 *
 * @param identifier - The test's identifier.
 * @param submission - The part's submission mode.
 */
const linearTestXmlOf = (identifier: string, submission: "individual" | "simultaneous") =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="part" navigation-mode="linear" submission-mode="${submission}"><qti-assessment-section identifier="section" title="section" visible="true">${refXml(MEMBER, SHORT, "")}${refXml(SAVED, OTHER, "")}</qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

/**
 * The shuffled test's members in document order, each its item ref and its item's document: every
 * item of the package that is neither adaptive nor templated, each once.
 */
const shuffledMembers = [
  { path: SHORT, ref: MEMBER },
  { path: OTHER, ref: SAVED },
  { path: MEMBER_MIN, ref: MEMBER_REF },
  { path: DRAFT_MIN, ref: DRAFT_REF },
  { path: ESSAY_MIN, ref: ESSAY_REF },
  { path: OPEN, ref: OPEN_REF },
] as const;

/**
 * The item resources every test over the six members depends on.
 */
const sixMembers = ["short", "other", "member-min", "draft-min", "essay-min", OPEN_REF] as const;

/**
 * A test of one linear part of one section, holding `content`.
 *
 * @param identifier - The test's identifier.
 * @param content - The section's content.
 * @param submission - The part's submission mode.
 */
const shuffledSectionXmlOf = (
  identifier: string,
  content: string,
  submission: "individual" | "simultaneous",
) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="part" navigation-mode="linear" submission-mode="${submission}"><qti-assessment-section identifier="section" title="section" visible="true">${content}</qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

const shuffledContent = `<qti-ordering shuffle="true"/>${shuffledMembers.map(({ path, ref }) => refXml(ref, path, "")).join("")}`;

const shuffledTestXml = shuffledSectionXmlOf("shuffled", shuffledContent, "simultaneous");

const shuffledIndividualTestXml = shuffledSectionXmlOf(
  "shuffled-individual",
  shuffledContent,
  "individual",
);

/**
 * The mixed tests' members in document order, each its item ref, its item's document, and `block`,
 * the shuffling section that holds it, if one does: {@link MEMBER} alone, then the section `first`
 * shuffling {@link SAVED} and {@link MEMBER_REF}, then an unshuffled section `middle` holding the
 * section `second`, which shuffles {@link DRAFT_REF} and {@link ESSAY_REF}, and then
 * {@link OPEN_REF}.
 */
const mixedMembers = [
  { block: undefined, path: SHORT, ref: MEMBER },
  { block: "first", path: OTHER, ref: SAVED },
  { block: "first", path: MEMBER_MIN, ref: MEMBER_REF },
  { block: "second", path: DRAFT_MIN, ref: DRAFT_REF },
  { block: "second", path: ESSAY_MIN, ref: ESSAY_REF },
  { block: undefined, path: OPEN, ref: OPEN_REF },
] as const;

/**
 * A test of one simultaneous part over {@link mixedMembers}: a shuffling section after a member, two
 * shuffling sections one after the other, the second inside an unshuffled section, and a member
 * after them.
 *
 * @param identifier - The test's identifier.
 * @param navigation - The part's navigation mode.
 */
const mixedTestXmlOf = (identifier: string, navigation: "linear" | "nonlinear") =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="part" navigation-mode="${navigation}" submission-mode="simultaneous"><qti-assessment-section identifier="top" title="top" visible="true">${refXml(MEMBER, SHORT, "")}<qti-assessment-section identifier="first" title="first" visible="true"><qti-ordering shuffle="true"/>${refXml(SAVED, OTHER, "")}${refXml(MEMBER_REF, MEMBER_MIN, "")}</qti-assessment-section><qti-assessment-section identifier="middle" title="middle" visible="true"><qti-assessment-section identifier="second" title="second" visible="true"><qti-ordering shuffle="true"/>${refXml(DRAFT_REF, DRAFT_MIN, "")}${refXml(ESSAY_REF, ESSAY_MIN, "")}</qti-assessment-section>${refXml(OPEN_REF, OPEN, "")}</qti-assessment-section></qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

/**
 * The loose test's members in document order.
 */
const looseMembers = [
  { block: "section", path: SHORT, ref: MEMBER },
  { block: "section", path: OTHER, ref: SAVED },
] as const;

const shuffledLooseTestXml = shuffledSectionXmlOf(
  "shuffled-loose",
  `<qti-ordering shuffle="true">
  <!-- each sitting draws its own order -->
</qti-ordering>${looseMembers.map(({ path, ref }) => `<qti-assessment-item-ref identifier="${ref}" href="${path}" fixed="false"/>`).join("")}`,
  "simultaneous",
);

const shuffledNestedTestXml = shuffledSectionXmlOf(
  "shuffled-nested",
  `<qti-ordering shuffle="true"/>${refXml(MEMBER, SHORT, "")}<qti-assessment-section identifier="inner" title="inner" visible="true">${refXml(SAVED, OTHER, "")}</qti-assessment-section>`,
  "simultaneous",
);

const shuffledFixedTestXml = shuffledSectionXmlOf(
  "shuffled-fixed",
  `<qti-ordering shuffle="true"/><qti-assessment-item-ref identifier="${MEMBER}" href="${SHORT}" fixed="true"/>${refXml(SAVED, OTHER, "")}`,
  "simultaneous",
);

const shuffledExtendedTestXml = shuffledSectionXmlOf(
  "shuffled-extended",
  `<qti-ordering shuffle="true"><by:rank xmlns:by="urn:example:ordering"/></qti-ordering>${refXml(MEMBER, SHORT, "")}${refXml(SAVED, OTHER, "")}`,
  "simultaneous",
);

const shuffledMarkupTestXml = shuffledSectionXmlOf(
  "shuffled-markup",
  `<qti-ordering shuffle="true"><span>by rank</span></qti-ordering>${refXml(MEMBER, SHORT, "")}${refXml(SAVED, OTHER, "")}`,
  "simultaneous",
);

/**
 * The test of shown members: one simultaneous, nonlinear part, {@link MEMBER} first, the one its
 * start presents, then the open essay {@link OPEN_REF}.
 */
const shownTestXml = controlledTestXml(
  "shown",
  "simultaneous",
  "",
  `${refXml(MEMBER, SHORT, "")}${refXml(OPEN_REF, OPEN, "")}`,
);

/**
 * A test of one individual, nonlinear part of two text entries, {@link MEMBER} and {@link SAVED},
 * under the time limits `limits` states, none where it is empty.
 *
 * @param identifier - The test's identifier.
 * @param limits - Its `qti-time-limits`, or nothing.
 */
const testXml = (identifier: string, limits: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}">${limits}<qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="individual"><qti-assessment-section identifier="section" title="section" visible="true"><qti-assessment-item-ref identifier="${MEMBER}" href="${SHORT}"/><qti-assessment-item-ref identifier="${SAVED}" href="${OTHER}"/></qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

/**
 * /**
 * The items of the two-part tests, each a text entry its ref names it by, in document order: the
 * first part's three, the second's two. The first part's first lists an empty
 * `qti-companion-materials-info`, which names no material (reading `companion-materials-empty`),
 * and the second part's each a scientific calculator, which a host shows exactly while the served
 * item lists it (the item alone carries companion materials, `AssessmentItemDType`); the first
 * part's second, `part-u`, takes any number of attempts (its item ref's `max-attempts` 0, Table
 * 7.19.1).
 */
const partMembers = [
  {
    materials: "<qti-companion-materials-info/>",
    part: "first",
    path: "items/part-a.xml",
    ref: "part-a",
  },
  { materials: "", part: "first", path: "items/part-u.xml", ref: "part-u" },
  { materials: "", part: "first", path: "items/part-b.xml", ref: "part-b" },
  {
    materials:
      "<qti-companion-materials-info><qti-calculator><qti-calculator-type>scientific</qti-calculator-type><qti-description>A scientific calculator.</qti-description></qti-calculator></qti-companion-materials-info>",
    part: "second",
    path: "items/part-c.xml",
    ref: "part-c",
  },
  {
    materials:
      "<qti-companion-materials-info><qti-calculator><qti-calculator-type>scientific</qti-calculator-type><qti-description>A scientific calculator.</qti-description></qti-calculator></qti-companion-materials-info>",
    part: "second",
    path: "items/part-d.xml",
    ref: "part-d",
  },
] as const;

/**
 * A two-part test's member's item: a text entry ({@link textEntryScoring}), its companion
 * materials before its body.
 *
 * @param identifier - The item's identifier, its ref's.
 * @param materials - Its `qti-companion-materials-info`, or nothing.
 */
const partItemXml = (
  identifier: string,
  materials: string,
) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en">
${textEntryScoring}${materials}<qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body>${textEntryProcessing}
</qti-assessment-item>`;

/**
 * The two-part test whose parts are both linear and individual: a Grades 6-8 gate form's shape.
 */
const PARTS_TEST = "parts.xml";

/**
 * The two-part test whose first part is nonlinear and simultaneous, its second linear and
 * individual.
 */
const PARTS_FREE_TEST = "parts-free.xml";

/**
 * The two-part test of {@link PARTS_FREE_TEST}'s modes whose parts are each timed, the first by
 * {@link firstPartSeconds}, the second by {@link secondPartSeconds}, its root by nothing: a
 * multi-part test's limits stand on its parts.
 */
const PARTS_TIMED_TEST = "parts-timed.xml";

/**
 * {@link PARTS_TIMED_TEST} with each part's time limits allowing late submission (Table 7.40.3), so
 * nothing a candidate does after a run-out is refused.
 */
const PARTS_LATE_TEST = "parts-late.xml";

/**
 * The two-part test with a `max-time` on its root, which this runtime does not deliver: a root
 * limit would cap the total its parts' extended limits add to (spec reading
 * `root-limit-multi-part`).
 */
const ROOT_PARTS_TEST = "parts-root.xml";

/**
 * {@link PARTS_TIMED_TEST} whose first part's time limits allow late submission and whose second
 * part's do not: Table 7.40.3's attribute is each `qti-time-limits` element's, so the first part's
 * late submission is no grant of the second's.
 */
const PARTS_MIXED_LATE_TEST = "parts-mixed-late.xml";

/**
 * A test of three untimed parts, each nonlinear and individual: {@link PARTS_TEST}'s two, the
 * first's modes on both, and a third of one member, the short text entry.
 */
const PARTS_THREE_TEST = "parts-three.xml";

/**
 * A test of three timed parts whose time limits each allow late submission (Table 7.40.3), so
 * nothing a candidate does after a run-out is refused: {@link PARTS_LATE_TEST}'s two and a third of
 * one member, the short text entry, timed by {@link thirdPartSeconds}. The test the part clocks'
 * schedules run on.
 */
const PARTS_THREE_LATE_TEST = "parts-three-late.xml";

/**
 * {@link PARTS_THREE_LATE_TEST} whose time limits allow no late submission (Table 7.40.3, its
 * default false), so a response past a part's run-out and the in-flight grace is refused.
 */
const PARTS_THREE_TIMED_TEST = "parts-three-timed.xml";

/**
 * The third part's `max-time`, in seconds.
 */
const thirdPartSeconds = 5;

/**
 * The two-part test whose first part states a `max-time` of 0, which this runtime does not deliver
 * on a part any more than on a root (spec reading `max-time-zero`).
 */
const PARTS_ZERO_TEST = "parts-zero.xml";

/**
 * The timed parts' `max-time`s, in seconds.
 */
const firstPartSeconds = 4;

const secondPartSeconds = 6;

/**
 * The session control a gate form writes on each part: one attempt, review allowed, as every gate's
 * item is reviewable once submitted (plate's `gate-allow-review`, `#plate/alpha/mastery-gate.ts`),
 * no feedback, no solution, no comment, may skip, no validation.
 */
const gatePartControl =
  '<qti-item-session-control max-attempts="1" show-feedback="false" allow-review="true" show-solution="false" allow-comment="false" allow-skipping="true" validate-responses="false"/>';

/**
 * The time limits of a two-part test with none: no `qti-time-limits` on either part or the root.
 */
const untimedParts = { first: "", root: "", second: "" } as const;

/**
 * A two-part test over {@link partMembers}: each part under {@link gatePartControl}, its members in
 * one invisible section, `part-u`'s ref under `max-attempts` 0 where its part is individual.
 *
 * @param identifier - The test's identifier.
 * @param first - The first part's navigation and submission modes.
 * @param limits - The `qti-time-limits` of each part and of the root, none where one is empty.
 */
const partsTestXmlOf = (
  identifier: string,
  first: readonly ["linear" | "nonlinear", "individual" | "simultaneous"],
  limits: Readonly<{ first: string; root: string; second: string }>,
) => {
  const partXml = (
    part: "first" | "second",
    [navigation, submission]: readonly [string, "individual" | "simultaneous"],
  ) =>
    `<qti-test-part identifier="${part}" navigation-mode="${navigation}" submission-mode="${submission}">${gatePartControl}${limits[part]}<qti-assessment-section identifier="${part}-items" title="${identifier}" visible="false">${partMembers
      .filter((member) => member.part === part)
      .map(({ path, ref }) =>
        refXml(
          ref,
          path,
          ref === "part-u" && submission === "individual"
            ? '<qti-item-session-control max-attempts="0"/>'
            : "",
        ),
      )
      .join("")}</qti-assessment-section></qti-test-part>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}">${limits.root}${partXml("first", first)}${partXml("second", ["linear", "individual"])}</qti-assessment-test>`;
};

/**
 * A `max-time` of a fraction of a microsecond past a second, `1.0000005`: its applied limit with no
 * additional time is the microsecond at or above it, 1,000,001, never the 1,000,000 rounding to
 * the nearest gives, which lies below the limit.
 */
const fractionSeconds = "1.0000005";

/**
 * The test of one part timed by {@link fractionSeconds}.
 */
const FRACTION_TEST = "fraction.xml";

/**
 * The `min-time` of {@link MIN_TEST}'s one part, in seconds: "the minimum duration, in seconds,
 * allocated" (Table 7.40.1).
 */
const minimumSeconds = 3;

/**
 * A test of one untimed part with a minimum time of {@link minimumSeconds} on its root.
 */
const MIN_TEST = "minimum.xml";

/**
 * A test of one part with a `min-time` of 2 and a `max-time` of 4, the one a candidate's
 * additional testing time scales, its minimum never.
 */
const MIN_MAX_TEST = "minimum-maximum.xml";

/**
 * A test of one part whose `min-time`, 5, is past its `max-time`, 4: a minimum no standard time
 * reaches, which this runtime does not deliver.
 */
const MIN_OVER_TEST = "minimum-over.xml";

/**
 * A test of one part whose `min-time` is past {@link longestMaxTime}, not delivered.
 */
const MIN_LONG_TEST = "minimum-long.xml";

/**
 * The two-part test whose first part's `min-time` equals its `max-time`, 2 (a timed section's
 * standard time as both, at the suite's scale), and whose second part has a `min-time` of 1 and no
 * maximum.
 */
const PARTS_MIN_TEST = "parts-minimum.xml";

/**
 * The timed tests' root `max-time`, in seconds: each is a test of one part, so its root's limit
 * times its part (§7.40).
 */
const maxTimeSeconds = 10;

/**
 * The tests: untimed; timed, ten seconds, allowing no late submission (Table 7.40.3: "Default =
 * false"); timed, allowing it; and timed by a limit of no time.
 */
const tests = [
  [UNTIMED_TEST, testXml("untimed", "")],
  [FRACTION_TEST, testXml("fraction", `<qti-time-limits max-time="${fractionSeconds}"/>`)],
  [MIN_TEST, testXml("minimum", `<qti-time-limits min-time="${String(minimumSeconds)}"/>`)],
  [MIN_MAX_TEST, testXml("minimum-maximum", '<qti-time-limits min-time="2" max-time="4"/>')],
  [MIN_OVER_TEST, testXml("minimum-over", '<qti-time-limits min-time="5" max-time="4"/>')],
  [MIN_LONG_TEST, testXml("minimum-long", '<qti-time-limits min-time="10000000000000"/>')],
  [TIMED_TEST, testXml("timed", `<qti-time-limits max-time="${String(maxTimeSeconds)}"/>`)],
  [
    LATE_TEST,
    testXml(
      "late",
      `<qti-time-limits max-time="${String(maxTimeSeconds)}" allow-late-submission="true"/>`,
    ),
  ],
  [ZERO_TEST, testXml("zero", '<qti-time-limits max-time="0"/>')],
] as const;

const testResource = (path: string, dependencies: readonly string[]) =>
  `<resource identifier="${path.replace(".xml", "")}" type="imsqti_test_xmlv3p0" href="${path}"><file href="${path}"/>${dependencies.map((dependency) => `<dependency identifierref="${dependency}"/>`).join("")}</resource>`;

/**
 * An item's resource, its identifier its document's name.
 *
 * @param path - The item's document.
 */
const itemResource = (path: string) =>
  `<resource identifier="${path.replace("items/", "").replace(".xml", "")}" type="imsqti_item_xmlv3p0" href="${path}"><file href="${path}"/></resource>`;

const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${PACKAGE}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="short" type="imsqti_item_xmlv3p0" href="${SHORT}"><file href="${SHORT}"/></resource><resource identifier="other" type="imsqti_item_xmlv3p0" href="${OTHER}"><file href="${OTHER}"/></resource>${[ESSAY_MIN, MEMBER_MIN, DRAFT_MIN, OPEN, ESSAY].map(itemResource).join("")}${[ESSAY_ANSWERED_TEST, ESSAY_ENDED_TEST].map((path) => testResource(path, [ESSAY_ITEM])).join("")}${tests.map(([path]) => testResource(path, ["short", "other"])).join("")}${controlTests.map(([path]) => testResource(path, ["essay-min", "member-min", "draft-min", "other"])).join("")}${testResource(SHOWING_TEST, ["short", "other", "member-min", "draft-min"])}${testResource(SHOWN_TEST, ["short", OPEN_REF])}${testResource(LINEAR_TEST, ["short", "other"])}${testResource(LINEAR_TOGETHER_TEST, ["short", "other"])}${[SHUFFLED_TEST, SHUFFLED_INDIVIDUAL_TEST, SHUFFLED_MIXED_TEST, SHUFFLED_FREE_TEST].map((path) => testResource(path, sixMembers)).join("")}${[SHUFFLED_LOOSE_TEST, SHUFFLED_NESTED_TEST, SHUFFLED_FIXED_TEST, SHUFFLED_EXTENDED_TEST, SHUFFLED_MARKUP_TEST].map((path) => testResource(path, ["short", "other"])).join("")}<resource identifier="rubric" type="imsqti_test_xmlv3p0" href="${RUBRIC_TEST}"><file href="${RUBRIC_TEST}"/>${[...rubricFiles.keys()].map((file) => `<file href="${file}"/>`).join("")}<dependency identifierref="short"/><dependency identifierref="other"/><dependency identifierref="member-min"/></resource>${[RUBRIC_SCORER_ROOT_TEST, RUBRIC_ROOT_ONLY_TEST].map((path) => testResource(path, ["short", "other"])).join("")}${testResource(RUBRIC_OTHER_VIEWS_TEST, ["short"])}${[RUBRIC_SECTION_TEST, RUBRIC_SECTION_TWIN, RUBRIC_PRINTED_TEST, RUBRIC_PRINTED_TWIN].map((path) => testResource(path, ["short"])).join("")}${partMembers.map(({ path }) => itemResource(path)).join("")}${[
  PARTS_TEST,
  PARTS_FREE_TEST,
  PARTS_TIMED_TEST,
  PARTS_LATE_TEST,
  ROOT_PARTS_TEST,
  PARTS_MIXED_LATE_TEST,
  PARTS_ZERO_TEST,
  PARTS_MIN_TEST,
]
  .map((path) =>
    testResource(
      path,
      partMembers.map(({ ref }) => ref),
    ),
  )
  .join(
    "",
  )}${[PARTS_THREE_TEST, PARTS_THREE_LATE_TEST, PARTS_THREE_TIMED_TEST].map((path) => testResource(path, [...partMembers.map(({ ref }) => ref), "short"])).join("")}</resources></manifest>`;

/**
 * The package's documents, each its source text by its path: the text-entry items, the minimal
 * items of the item-session controls, the open essay, and the tests over them. What the publish
 * writes and the graded calls' programs compile from.
 */
const documents: ReadonlyMap<string, string> = new Map([
  [SHORT, textEntryXml(MEMBER)],
  [OTHER, textEntryXml(SAVED)],
  ...controlsMembers
    .filter((member) => member.path !== OTHER)
    .map(({ path, ref }) => [path, minimumXml(ref)] as const),
  [OPEN, openXml],
  [ESSAY, essayXml],
  [
    ESSAY_ANSWERED_TEST,
    controlledTestXml("essay-answered", "individual", "", refXml(ESSAY_ITEM, ESSAY, "")),
  ],
  [
    ESSAY_ENDED_TEST,
    controlledTestXml("essay-ended", "simultaneous", "", refXml(ESSAY_ITEM, ESSAY, "")),
  ],
  ...tests,
  ...controlTests,
  [SHOWING_TEST, showingTestXml],
  [SHOWN_TEST, shownTestXml],
  [LINEAR_TEST, linearTestXmlOf("linear", "individual")],
  [LINEAR_TOGETHER_TEST, linearTestXmlOf("linear-together", "simultaneous")],
  [SHUFFLED_TEST, shuffledTestXml],
  [SHUFFLED_INDIVIDUAL_TEST, shuffledIndividualTestXml],
  [SHUFFLED_MIXED_TEST, mixedTestXmlOf("shuffled-mixed", "linear")],
  [SHUFFLED_FREE_TEST, mixedTestXmlOf("shuffled-free", "nonlinear")],
  [SHUFFLED_LOOSE_TEST, shuffledLooseTestXml],
  [SHUFFLED_NESTED_TEST, shuffledNestedTestXml],
  [SHUFFLED_FIXED_TEST, shuffledFixedTestXml],
  [SHUFFLED_EXTENDED_TEST, shuffledExtendedTestXml],
  [SHUFFLED_MARKUP_TEST, shuffledMarkupTestXml],
  [RUBRIC_TEST, rubricTestXml],
  [RUBRIC_SCORER_ROOT_TEST, rubricScorerRootTestXml],
  [RUBRIC_ROOT_ONLY_TEST, rubricRootOnlyTestXml],
  [RUBRIC_OTHER_VIEWS_TEST, rubricOtherViewsTestXml],
  [
    RUBRIC_SECTION_TEST,
    rubricSectionTestXmlOf("rubric-section", rubricXml("candidate", "The section.")),
  ],
  [RUBRIC_SECTION_TWIN, rubricSectionTestXmlOf("rubric-section-twin", "")],
  [
    RUBRIC_PRINTED_TEST,
    rubricPrintedTestXmlOf("rubric-printed", '<qti-printed-variable identifier="SCORE"/>'),
  ],
  [RUBRIC_PRINTED_TWIN, rubricPrintedTestXmlOf("rubric-printed-twin", "")],
  ...partMembers.map(({ materials, path, ref }) => [path, partItemXml(ref, materials)] as const),
  [PARTS_TEST, partsTestXmlOf("parts", ["linear", "individual"], untimedParts)],
  [PARTS_FREE_TEST, partsTestXmlOf("parts-free", ["nonlinear", "simultaneous"], untimedParts)],
  [
    PARTS_TIMED_TEST,
    partsTestXmlOf("parts-timed", ["nonlinear", "simultaneous"], {
      first: `<qti-time-limits max-time="${String(firstPartSeconds)}"/>`,
      root: "",
      second: `<qti-time-limits max-time="${String(secondPartSeconds)}"/>`,
    }),
  ],
  [
    PARTS_LATE_TEST,
    partsTestXmlOf("parts-late", ["nonlinear", "simultaneous"], {
      first: `<qti-time-limits max-time="${String(firstPartSeconds)}" allow-late-submission="true"/>`,
      root: "",
      second: `<qti-time-limits max-time="${String(secondPartSeconds)}" allow-late-submission="true"/>`,
    }),
  ],
  [
    ROOT_PARTS_TEST,
    partsTestXmlOf("parts-root", ["nonlinear", "simultaneous"], {
      first: "",
      root: '<qti-time-limits max-time="600"/>',
      second: "",
    }),
  ],
  [
    PARTS_MIXED_LATE_TEST,
    partsTestXmlOf("parts-mixed-late", ["nonlinear", "simultaneous"], {
      first: `<qti-time-limits max-time="${String(firstPartSeconds)}" allow-late-submission="true"/>`,
      root: "",
      second: `<qti-time-limits max-time="${String(secondPartSeconds)}"/>`,
    }),
  ],
  [
    PARTS_MIN_TEST,
    partsTestXmlOf("parts-minimum", ["nonlinear", "simultaneous"], {
      first: '<qti-time-limits min-time="2" max-time="2"/>',
      root: "",
      second: '<qti-time-limits min-time="1"/>',
    }),
  ],
  [
    PARTS_ZERO_TEST,
    partsTestXmlOf("parts-zero", ["nonlinear", "simultaneous"], {
      first: '<qti-time-limits max-time="0"/>',
      root: "",
      second: "",
    }),
  ],
  [
    PARTS_THREE_LATE_TEST,
    partsTestXmlOf("parts-three-late", ["nonlinear", "simultaneous"], {
      first: `<qti-time-limits max-time="${String(firstPartSeconds)}" allow-late-submission="true"/>`,
      root: "",
      second: `<qti-time-limits max-time="${String(secondPartSeconds)}" allow-late-submission="true"/>`,
    }).replace(
      "</qti-assessment-test>",
      `<qti-test-part identifier="third" navigation-mode="nonlinear" submission-mode="individual">${gatePartControl}<qti-time-limits max-time="${String(thirdPartSeconds)}" allow-late-submission="true"/><qti-assessment-section identifier="third-items" title="parts-three-late" visible="false">${refXml(MEMBER, SHORT, "")}</qti-assessment-section></qti-test-part></qti-assessment-test>`,
    ),
  ],
  [
    PARTS_THREE_TIMED_TEST,
    partsTestXmlOf("parts-three-timed", ["nonlinear", "simultaneous"], {
      first: `<qti-time-limits max-time="${String(firstPartSeconds)}"/>`,
      root: "",
      second: `<qti-time-limits max-time="${String(secondPartSeconds)}"/>`,
    }).replace(
      "</qti-assessment-test>",
      `<qti-test-part identifier="third" navigation-mode="nonlinear" submission-mode="individual">${gatePartControl}<qti-time-limits max-time="${String(thirdPartSeconds)}"/><qti-assessment-section identifier="third-items" title="parts-three-timed" visible="false">${refXml(MEMBER, SHORT, "")}</qti-assessment-section></qti-test-part></qti-assessment-test>`,
    ),
  ],
  [
    PARTS_THREE_TEST,
    partsTestXmlOf("parts-three", ["nonlinear", "individual"], untimedParts).replace(
      "</qti-assessment-test>",
      `<qti-test-part identifier="third" navigation-mode="nonlinear" submission-mode="individual">${gatePartControl}<qti-assessment-section identifier="third-items" title="parts-three" visible="false">${refXml(MEMBER, SHORT, "")}</qti-assessment-section></qti-test-part></qti-assessment-test>`,
    ),
  ],
]);

/**
 * The one package's {@link documents} as the import reads them, the tree its publish stores.
 */
const suiteRead = Effect.scoped(
  Effect.gen(function* read() {
    const fs = yield* FileSystem.FileSystem;
    const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${PACKAGE}-` });
    yield* fs.makeDirectory(`${dir}/items`, { recursive: true });
    yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifest);
    for (const [path, xml] of documents) {
      yield* fs.writeFileString(`${dir}/${path}`, xml);
    }
    yield* fs.makeDirectory(`${dir}/images`, { recursive: true });
    for (const [path, bytes] of rubricFiles) {
      yield* fs.writeFileString(`${dir}/${path}`, bytes);
    }

    return yield* readPackage(PackageLocation.Directory({ path: dir }), PACKAGE);
  }),
);

/**
 * The one package's {@link documents}, published through the publisher's login (`publishedOf`).
 */
const published = Effect.gen(function* publish() {
  const outcome = yield* publishedOf(yield* suiteRead);
  assert.include(["accepted", "unchanged"], outcome._tag, `${PACKAGE}: published`);
});

/**
 * The instant whose snapshot holds an attempt's values: the save it submitted (`SubmittedSave`),
 * which an end's attempt names in place of copying it, else the attempt's own.
 *
 * @param saves - The child's submitted saves.
 * @param attempt - The attempt.
 * @returns The instant.
 */
const submittedAtOf = (
  saves: readonly Readonly<{ at: bigint; path: string; saved: bigint; stage: bigint }>[],
  attempt: Readonly<{ at: bigint; path: string; stage: bigint }>,
) =>
  Option.match(
    Arr.findFirst(
      saves,
      (save) =>
        save.path === attempt.path && save.stage === attempt.stage && save.at === attempt.at,
    ),
    { onNone: () => attempt.at, onSome: ({ saved }) => saved },
  );

/**
 * A text entry's posted response: `RESPONSE` the string given, NULL where it is empty.
 *
 * @param text - The string.
 * @returns The response's value, by its identifier.
 */
const stringResponse = (text: string): ReadonlyMap<string, Value> =>
  new Map([["RESPONSE", textValue("string", text)]]);

/**
 * Grizzle's decoder of a write's facts, the one admission of the host rows a case writes: a row it
 * refuses is the suite's defect.
 */
const decoder = Result.getOrThrow(gCompile.factsDecoder(ResultLevel));

/**
 * A relation's host rows as the write takes them, as grizzle's decoder admits them.
 */
const rowsOf = <K extends Parameters<typeof decoder.decode>[0]>(
  relation: K,
  rows: readonly unknown[],
) => Result.getOrThrow(decoder.decode(relation, rows));

/**
 * The decision seed of every sitting the suite takes through the test runtime's take, from which
 * its members' processing seeds derive (the machine's `processing_seed`).
 */
const DECISION = toDecisionSeed("7d3c2a4e-58b1-4f6a-9c0d-2b8e5f1a6c34");

/**
 * The laws a refusal names. The suite's login is over the composition's top level, so every law its
 * writes can break is of its own levels, named in `laws` (`every`, `first` or `some`), a key's or a
 * check's over a stored relation at COMMIT among them (grizzle 380c1a7d6); a refusal by a level
 * above it cannot arise, and fails the case.
 *
 * @param refused The refusal.
 * @returns The laws it names.
 */
const refusedLawsOf = (refused: g.BrokenLaws) =>
  refused.kind === "above"
    ? assert.fail(`a refusal by a level above the suite's: ${Formatter.format(refused)}`)
    : refused.laws;

/**
 * Whether a refusal names one of the ledger's laws, each by the name its catalog gives it
 * (`#ledger/laws.ts`).
 *
 * @param refused The refusal.
 * @param names The laws' names.
 * @returns Whether the refusal names one of them.
 */
const refusedBy = (refused: g.BrokenLaws, names: readonly LedgerLawName[]) =>
  refusedLawsOf(refused).some(({ law }) => names.some((name) => law.entry.name === name));

/**
 * The relations a sign of presence writes (`#ledger/sitting-programs.ts` presenceAt): its window,
 * the sitting's latest and its session's last, and the clocks and stretches of the parts it moves.
 */
const signRelations: ReadonlySet<string> = new Set([
  "PartClock",
  "PartStretch",
  "Presence",
  "PresenceLatest",
  "PresenceSessionLast",
]);

/**
 * Whether a write's outcome is its sign of presence alone: accepted, with its window added or put
 * (`Presence`), and nothing added, deleted or put outside the relations a sign writes
 * ({@link signRelations}). A save of a member that takes no response is still the candidate on
 * screen, a sign of presence (the ruling of 2026-12-01), so on the database's own clock, past the
 * last sign, it grows the window and writes no save.
 *
 * @param outcome - The write's outcome.
 */
const signedAlone = (
  outcome: Readonly<{
    _tag: string;
    counts?: Iterable<Readonly<{ added: bigint; deleted: bigint; put: bigint; relation: string }>>;
  }>,
) => {
  const counts = Arr.fromIterable(outcome.counts ?? []);

  return (
    outcome._tag === "accepted" &&
    counts.some(({ added, put, relation }) => relation === "Presence" && added + put > 0n) &&
    counts.every(
      ({ added, deleted, put, relation }) =>
        signRelations.has(relation) || added + deleted + put === 0n,
    )
  );
};

/**
 * A read's string singles, each row with its text for its cell: its rows whose cell is a string's.
 *
 * @param rows - The read's rows.
 * @returns The string rows, each holding its text.
 */
const stringsOf = <R extends Readonly<{ value: QtiSingle }>>(rows: Iterable<R>) =>
  Arr.fromIterable(rows).flatMap((row) =>
    row.value.tag === "string" ? [{ ...row, value: row.value.value }] : [],
  );

/**
 * An evaluator's call of an essay case, on one of its two draws: a reply of a score, or a decline.
 */
type EssayEvaluation =
  | Readonly<{ draw: 1 | 2; kind: "reply"; score: number }>
  | Readonly<{ draw: 1 | 2; kind: "decline" }>;

/**
 * An essay case: a fresh child's sitting of an essay test, the essay graded where `mode` says (its
 * answer in an individual part, the end after a save in a simultaneous one) on its `response`, then
 * the evaluator's calls in order, each one evaluation.
 */
type EssayCase = Readonly<{
  name: string;
  mode: "answer" | "submit";
  response: string;
  evaluations: readonly EssayEvaluation[];
}>;

/**
 * The responses an essay case gives, from the values the item's rule branches on: blank ones, which
 * its `is-null(normalize-space(markup-text(RESPONSE)))` finds empty (whitespace alone, and markup
 * holding only whitespace), and ones with text, which reach both draws.
 */
const essayResponses = ["  ", "<p> </p>", "A push.", "A push to the left."] as const;

/**
 * The scores a reply gives a draw: from none to MAXSCORE, each inside rubric-score's contract
 * ("`score` is in [0, maximum]").
 */
const essayScores = [0, 0.5, 1, essayMaximum] as const;

/**
 * One evaluation of one of the essay's draws: a reply of a score, or a decline.
 */
const essayEvaluation: Gen<EssayEvaluation> = (source) => {
  const which = source.draw(boolean) ? 2 : 1;

  return source.draw(int(0, 3)) === 0
    ? { draw: which, kind: "decline" }
    : { draw: which, kind: "reply", score: source.draw(element(essayScores)) };
};

/**
 * Whether an essay's response is blank as its rule reads it: nothing but whitespace once its
 * markup's tags are read out, a scanner over its characters.
 *
 * @param response - The response.
 */
const blankEssay = (response: string) => {
  let inTag = false;
  for (const character of response) {
    if (character === "<") {
      inTag = true;
    } else if (character === ">") {
      inTag = false;
    } else if (!inTag && character.trim() !== "") {
      return false;
    }
  }

  return true;
};

/**
 * Every essay case: answered or ended, on any of {@link essayResponses}; a blank one, which
 * demands no draw, takes no evaluation, and any other up to four evaluator's calls of its draws,
 * none after both are replied, since the grade is then complete.
 */
const essaySpace: Gen<EssayCase> = (source) => {
  const mode = source.draw(boolean) ? "submit" : "answer";
  const response = source.draw(element(essayResponses));
  const evaluations: EssayEvaluation[] = [];
  const replied = new Set<1 | 2>();
  const calls = blankEssay(response) ? 0 : source.draw(int(0, 4));
  while (evaluations.length < calls && replied.size < 2) {
    const evaluation = source.draw(essayEvaluation);
    evaluations.push(evaluation);
    if (evaluation.kind === "reply") {
      replied.add(evaluation.draw);
    }
  }

  return {
    evaluations,
    mode,
    name: `${mode === "answer" ? "answered" : "ended"} on ${JSON.stringify(response)}, ${JSON.stringify(evaluations)}`,
    response,
  };
};

/**
 * What the essay table holds once a case's calls stand: the draws still pending, by number; the
 * attempt's status; its SCORE and credit kind where it is processed; and whether its sitting is
 * final, an ended one's alone.
 */
type EssayExpected = Readonly<{
  pending: readonly (1 | 2)[];
  status: "final" | "pendingResponseProcessing";
  score: Option.Option<number>;
  credit: Option.Option<"full" | "none" | "partial">;
  final: boolean;
}>;

/**
 * The credit kind of a SCORE against MAXSCORE 2 (the owner's rule: none at or below 0, full at or
 * past the maximum, partial between).
 *
 * @param score - SCORE.
 */
const essayCreditOf = (score: number): "full" | "none" | "partial" => {
  if (score <= 0) {
    return "none";
  }

  return score >= essayMaximum ? "full" : "partial";
};

/**
 * The essay table, the ruling's (metis main, 2026-11-28; `#ledger/grading/unscored.test.ts`): a
 * draw is open until a reply or a decline is recorded of it, a reply its answer and a draw declined
 * and never replied every draw of it declined. While a draw is open the attempt waits, each draw
 * with no reply pending (`PendingApplication`: a declined draw still reads pending while its
 * attempt waits); once none is open it is final, its SCORE the best reply, or, every draw
 * declined, unscored: no SCORE and no credit, never a default 0. A reply or a decline after that
 * changes nothing: the completion graded it, and a processed attempt is never graded again; and a
 * draw's first reply stands, the evaluator's write recording a reply or a decline only of a draw
 * still pending (`#ledger/evaluation-programs.ts`: "a redelivered reply finds nothing").
 *
 * @param c - The case.
 */
const essayExpectedOf = (c: EssayCase): EssayExpected => {
  if (blankEssay(c.response)) {
    return {
      credit: Option.some("none"),
      final: c.mode === "submit",
      pending: [],
      score: Option.some(0),
      status: "final",
    };
  }

  const replied = new Map<1 | 2, number>();
  const declined = new Set<1 | 2>();
  const openNow = () => ([1, 2] as const).filter((n) => !replied.has(n) && !declined.has(n));
  for (const evaluation of c.evaluations) {
    if (openNow().length === 0) {
      break;
    }

    if (replied.has(evaluation.draw)) {
      continue;
    }

    if (evaluation.kind === "reply") {
      replied.set(evaluation.draw, evaluation.score);
    } else {
      declined.add(evaluation.draw);
    }
  }
  const open = openNow();
  if (open.length > 0) {
    return {
      credit: Option.none(),
      final: false,
      pending: ([1, 2] as const).filter((n) => !replied.has(n)),
      score: Option.none(),
      status: "pendingResponseProcessing",
    };
  }

  const score =
    replied.size > 0
      ? Option.some(Arr.reduce([...replied.values()], 0, (best, each) => Math.max(best, each)))
      : Option.none();

  return {
    credit: score.pipe(Option.map((value) => essayCreditOf(value))),
    final: c.mode === "submit",
    pending: [],
    score,
    status: "final",
  };
};

/**
 * The situations the essay space must reach.
 */
const essaySituations = [
  "a blank essay scored with no draw",
  "an essay waiting on its draws",
  "a reply completing the grade",
  "a decline leaving its draw pending",
  "every draw declined, unscored and final",
  "an ended sitting final once nothing waits",
] as const;

type EssaySituation = (typeof essaySituations)[number];

/**
 * One essay case: a fresh child's sitting of the essay's test, taken and entered at the essay; the
 * essay answered (an individual part's answer, graded in its write) or saved and the sitting ended
 * (the end graded in its write); then each evaluation through the evaluator's call
 * (`#ledger/test/graded-calls.ts` evaluate), its draw named by the operator its grade demanded, in
 * document order; then the pending applications, the attempt's status, its SCORE and credit, and
 * whether the sitting is final held to {@link essayExpectedOf}.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdEssay = (c: EssayCase, child: string, note: (situation: EssaySituation) => void) =>
  Effect.gen(function* hold() {
    const expected = essayExpectedOf(c);
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const calls = yield* gradedCalls;
    const sitting = { child, stage: toSittingKey(1n) };
    const test = c.mode === "answer" ? ESSAY_ANSWERED_TEST : ESSAY_ENDED_TEST;
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: test, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the take`);

    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: ESSAY_ITEM },
    });
    assert.strictEqual(entered._tag, "accepted", `${c.name}: the entry`);

    const given = toBrowserReading(
      Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at,
    );
    const response = stringResponse(c.response);
    if (c.mode === "answer") {
      const answered = yield* calls.answer(
        { ...sitting, given, item: ESSAY_ITEM, next: [] },
        { kind: "posted", values: response },
      );
      assert.strictEqual(answered._tag, "accepted", `${c.name}: the answer, graded`);
    } else {
      const saved = yield* db.workload.saveTestItem.once({
        facts: {},
        params: {
          ...sitting,
          given,
          item: ESSAY_ITEM,
          ...(yield* cellRowsOf(response)),
          ...(yield* saveAnchorOf(
            db.workload.answerInputs.once({
              facts: {},
              params: { child: sitting.child, item: ESSAY_ITEM, stage: sitting.stage },
            }),
          )),
        },
      });
      assert.strictEqual(saved._tag, "accepted", `${c.name}: the save`);

      const ended = yield* calls.endPart({ ...sitting, by: "candidate", part: "part" });
      assert.strictEqual(ended._tag, "accepted", `${c.name}: the end, graded`);
    }

    const pendingNow = Effect.map(
      db.workload.applicationsOf.once({ facts: {}, params: { child } }),
      (rows) =>
        Arr.sort(
          Arr.fromIterable(rows),
          Order.mapInput(Order.BigInt, (row: Readonly<{ operator: bigint }>) => row.operator),
        ),
    );
    const demanded = yield* pendingNow;
    const operatorOf = new Map(demanded.map((row, k) => [k + 1, row] as const));
    const operands = Arr.sort(
      Arr.fromIterable(yield* db.workload.operandsOf.once({ facts: {}, params: { child } })),
      Order.mapInput(Order.BigInt, (row: Readonly<{ operator: bigint }>) => row.operator),
    );
    assert.deepStrictEqual(
      operands.map((row) => [row.operator, row.at, row.response]),
      demanded.map((row) => [row.operator, row.at, c.response]),
      `${c.name}: each demanded draw's request carries the essay as the child gave it, answered or saved and submitted by the end`,
    );
    if (demanded.length > 0) {
      note("an essay waiting on its draws");
    }

    for (const [k, evaluation] of c.evaluations.entries()) {
      const application = Option.getOrThrow(Option.fromNullishOr(operatorOf.get(evaluation.draw)));
      const row = {
        at: application.at,
        child,
        grader: grader.version,
        operator: application.operator,
        package: PACKAGE,
        path: ESSAY,
        request: g.Sha256.ofBytes(new TextEncoder().encode(`${child} ${String(k)}`)),
        stage: sitting.stage,
      };
      const evaluated = yield* calls.evaluate(
        sitting,
        evaluation.kind === "reply"
          ? {
              declines: [],
              feedbacks: [],
              replies: [{ ...row, score: toReplyScore(evaluation.score) }],
            }
          : { declines: [{ ...row, reason: "refused" }], feedbacks: [], replies: [] },
      );
      assert.include(
        ["accepted", "unchanged"],
        evaluated._tag,
        `${c.name}: evaluation ${String(k + 1)}, the evaluator's call`,
      );
      if (evaluation.kind === "decline" && expected.status === "pendingResponseProcessing") {
        note("a decline leaving its draw pending");
      }
    }

    const pendingDraws = (yield* pendingNow).map((row) =>
      demanded.findIndex((each) => each.operator === row.operator) === 0 ? 1 : 2,
    );
    const statuses = Arr.fromIterable(
      yield* db.workload.statusesOf.once({ facts: {}, params: { child } }),
    ).filter((row) => row.path === ESSAY);
    const scores = Arr.fromIterable(
      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
    ).flatMap((row) =>
      row.path === ESSAY && row.variable === "SCORE" && row.value.tag === "float"
        ? [row.value.value]
        : [],
    );
    const credits = Arr.fromIterable(
      yield* db.workload.creditsOf.once({
        facts: {},
        params: { child, package: PACKAGE, path: ESSAY, stage: sitting.stage },
      }),
    ).map((row) => row.kind);
    const finals = Arr.fromIterable(
      yield* db.workload.finalsOf.once({ facts: {}, params: { child } }),
    );
    assert.deepStrictEqual<unknown>(
      {
        credit: Arr.head(credits),
        final: finals.some((row) => row.stage === sitting.stage),
        pending: pendingDraws,
        score: Arr.head(scores),
        status: statuses.map((row) => row.status),
      },
      {
        credit: expected.credit,
        final: expected.final,
        pending: expected.pending,
        score: expected.score,
        status: [expected.status],
      },
      `${c.name}: what waits, the attempt's status, its SCORE and credit, and whether the sitting is final`,
    );
    if (demanded.length === 0) {
      note("a blank essay scored with no draw");
    }

    if (Option.isSome(expected.score) && demanded.length > 0) {
      note("a reply completing the grade");
    }

    if (Option.isNone(expected.score) && expected.status === "final") {
      note("every draw declined, unscored and final");
    }

    if (expected.final) {
      note("an ended sitting final once nothing waits");
    }
  });

/**
 * The instant every case on the moved clock starts from, 2026-11-25T12:00:00Z, in microseconds
 * since the Unix epoch. Each case is a fresh child's, and every clock of a sitting has its child
 * for its child, so no stamp of another case is a head a case's stamps meet: each instant a case
 * states is the instant its writes stamp, in every run.
 */
const clockStart = 1_795_608_000_000_000n;

/**
 * A second of the database's clock, in microseconds.
 */
const oneSecond = 1_000_000n;

/**
 * A tenth of a second, in microseconds: the span between a case's moves where only their order
 * matters.
 */
const tenth = 100_000n;

/**
 * A case's Dbs over the moved clock (`#ledger/test/result-clock.ts`), the runner's and the presence
 * role's, whose every call reads the instant the case last stated, {@link clockStart} until it
 * states one: the clocked parameters of the call and every instant it stamps. `at(instant, call)`
 * states `instant` and makes `call` at it.
 */
const clockedDb = Effect.gen(function* openClocked() {
  const { suite } = yield* (yield* MovedSuite).moved;
  const clock = yield* Ref.make(clockStart);
  const db = yield* gRuntime.Db.openMoved(suite.roles.result_runner, {}, Ref.get(clock));
  const presence = yield* gRuntime.Db.openMoved(suite.roles.presence_runner, {}, Ref.get(clock));
  const at = <A, E, R>(instant: bigint, call: Effect.Effect<A, E, R>) =>
    Effect.andThen(Ref.set(clock, instant), call);

  return { at, db, presence } as const;
});

/**
 * An end through a part over a case's moved Db, graded, as the suite's end makes it
 * (`#ledger/test/graded-calls.ts` endPart), each call at the instant the case last stated.
 *
 * @param db - The case's runner Db over the moved clock.
 * @param programs - The compiled programs of the package's documents.
 * @param sitting - The sitting, the part its end ends through (its `qti-test-part` identifier)
 *   and who ends it.
 */
const movedEndPart = (
  db: ClockedDb["db"],
  programs: ReturnType<typeof storedProgramsOf>,
  sitting: Readonly<{
    by: "candidate" | "event";
    child: string;
    part: string;
    stage: SittingKeyValue;
  }>,
) =>
  endPartGraded(
    {
      read: Effect.flatMap(
        db.workload.endInputs.once({
          facts: {},
          params: { child: sitting.child, part: sitting.part, stage: sitting.stage },
        }),
        (rows) =>
          Option.match(Arr.head(Arr.fromIterable(rows)), {
            onNone: () => Effect.die(`no sitting of ${sitting.child}`),
            onSome: (row) => Effect.succeed(Option.some(row)),
          }),
      ),
      write: (params) =>
        db.workload.endPartGraded.once({ facts: {}, params: { ...sitting, ...params, next: [] } }),
    },
    programs,
  );

/**
 * A presentation over a case's moved Db, graded, as the suite's presentation makes it
 * (`#ledger/test/graded-calls.ts` present): the move and the ends of every part it leaves, none in
 * a test of one part, each call at the instant the case last stated.
 *
 * @param db - The case's runner Db over the moved clock.
 * @param programs - The compiled programs of the package's documents.
 * @param sitting - The sitting and the member's item ref.
 */
const movedPresent = (
  db: ClockedDb["db"],
  programs: ReturnType<typeof storedProgramsOf>,
  sitting: Readonly<{ child: string; item: string; stage: SittingKeyValue }>,
) =>
  endPartGraded(
    {
      read: Effect.flatMap(db.workload.moveEnding.once({ facts: {}, params: sitting }), (ending) =>
        Arr.isReadonlyArrayEmpty(Arr.fromIterable(ending))
          ? Effect.succeed(Option.none())
          : Effect.flatMap(db.workload.moveInputs.once({ facts: {}, params: sitting }), (rows) =>
              Option.match(Arr.head(Arr.fromIterable(rows)), {
                onNone: () => Effect.die(`no sitting of ${sitting.child}`),
                onSome: (row) => Effect.succeed(Option.some(row)),
              }),
            ),
      ),
      write: (params) =>
        db.workload.presentGraded.once({ facts: {}, params: { ...sitting, ...params, next: [] } }),
    },
    programs,
  );

/**
 * The instants a program's `entered` read-back gives, each candidate session it began.
 *
 * @param reads - The program's read-backs.
 */
const entryInstantsOf = (reads: Readonly<{ entered: Iterable<Readonly<{ at: bigint }>> }>) =>
  Arr.fromIterable(reads.entered).map((row) => row.at);

/**
 * A timed part's allowance as an application states it at the take: its applied limit, in
 * microseconds, or the candidate's unlimited time (AfA PNP 3.0 Table 5.6.3).
 */
type Allowance = Readonly<{ kind: "budget"; micros: bigint }> | Readonly<{ kind: "unlimited" }>;

/**
 * A part's allowance as an application computes it at the take: its `max-time` with the
 * candidate's additional testing time applied by AfA PNP 3.0's one function
 * (`@qti-pie/afa-pnp/time.ts` maxTimeWithAdditionalTime), in whole microseconds, the resolution of
 * the database's clock, the least at or above it (its ceiling: a limit rounded to the nearest
 * microsecond may fall below the `max-time`, which "Budget never below its limit" refuses); none is
 * the candidate's unlimited time.
 *
 * @param seconds - The part's `max-time`.
 * @param additional - The candidate's additional testing time, none where the profile gives none.
 */
const allowanceAt = (seconds: number, additional: Option.Option<TestingTimeAllowance>): Allowance =>
  Option.match(
    Result.getOrElse(
      maxTimeWithAdditionalTime(Schema.decodeSync(Seconds)(seconds), additional),
      (refused) => assert.fail(refused.message),
    ),
    {
      onNone: (): Allowance => ({ kind: "unlimited" }),
      onSome: (allowed): Allowance => ({
        kind: "budget",
        micros: BigInt(Math.ceil(allowed * 1_000_000)),
      }),
    },
  );

/**
 * An allowance's applied limit, in microseconds, which an allowance of a finite additional time
 * has.
 *
 * @param allowance - The allowance.
 */
const budgetOf = (allowance: Allowance) => (allowance.kind === "budget" ? allowance.micros : 0n);

/**
 * A candidate's additional testing time: none, a time multiplier of 1 to 2 in quarters, or no
 * extra fixed minutes or one, each a third of the draws (AfA PNP 3.0 Table 5.6); the unlimited
 * grant is its own draw where a space states it.
 */
const additionalOf: Gen<Option.Option<TestingTimeAllowance>> = oneOf([
  constant(Option.none<TestingTimeAllowance>()),
  map(int(4, 8), (quarters) =>
    Option.some(
      Schema.decodeSync(TestingTimeAllowance)({
        _tag: "time-multiplier",
        multiplier: quarters / 4,
      }),
    ),
  ),
  map(int(0, 1), (minutes) =>
    Option.some(Schema.decodeSync(TestingTimeAllowance)({ _tag: "fixed-minutes", minutes })),
  ),
]);

/**
 * The take of a sitting of the timed test `path` with each timed part's allowance, by the part's
 * identifier, in the take's one transaction (`takeTimed`), as an application's take writes them.
 *
 * @param path - The test.
 * @param sitting - The sitting's key.
 * @param allowances - Each timed part's allowance, by its identifier.
 */
const takeTimedOf = (
  path: string,
  sitting: Readonly<{ child: string; stage: SittingKeyValue }>,
  allowances: Readonly<Record<string, Allowance>>,
) =>
  Effect.gen(function* takeTimed() {
    const { db } = yield* clockedDb;
    const parts = Arr.fromIterable(
      yield* db.workload.testPartsOf.once({ facts: {}, params: { package: PACKAGE, path } }),
    );
    const placed = Object.entries(allowances).flatMap(([identifier, allowance]) =>
      parts
        .filter((part) => part.part === identifier)
        .map((part) => ({ allowance, part: part.start })),
    );
    assert.strictEqual(
      placed.length,
      Object.keys(allowances).length,
      `${path}: every timed part's allowance names a part of the test`,
    );

    return yield* db.workload.takeTimed.once({
      facts: {
        insert: {
          PartBudget: rowsOf(
            "PartBudget",
            placed.flatMap(({ allowance, part }) =>
              allowance.kind === "budget" ? [{ ...sitting, micros: allowance.micros, part }] : [],
            ),
          ),
          PartUnlimited: rowsOf(
            "PartUnlimited",
            placed.flatMap(({ allowance, part }) =>
              allowance.kind === "unlimited" ? [{ ...sitting, part }] : [],
            ),
          ),
        },
      },
      params: { ...sitting, package: PACKAGE, path, seed: DECISION },
    });
  });

/**
 * The beacons a candidate on screen sends from `from` up to, not including, `until`, one every
 * {@link presenceGraceMicros}, the longest gap a window bridges: each extends the window before
 * it, so the open part's clock runs from `from` to the last of them, each accepted. `from` lies
 * after the sitting's last sign, within the grace of it: a sign at or before the last one adds
 * nothing (`#ledger/sitting-programs.ts` presenceAt), and is `unchanged`.
 *
 * @param sitting - The sitting's key.
 * @param from - The first beacon's instant, after the last sign.
 * @param until - The instant the run stops before.
 */
const beaconsBetween = (
  sitting: Readonly<{ child: string; stage: SittingKeyValue }>,
  from: bigint,
  until: bigint,
) =>
  Effect.gen(function* beacons() {
    const { at, presence } = yield* clockedDb;
    for (let instant = from; instant < until; instant += presenceGraceMicros) {
      const sent = yield* at(
        instant,
        presence.workload.beaconTest.once({ facts: {}, params: sitting }),
      );
      assert.strictEqual(sent._tag, "accepted", `the beacon at ${String(instant)}`);
    }
  });

/**
 * When a response case's save is given: before the sitting's first candidate session, in its open
 * one, after its suspension, or after its end, every place a save can fall among a sitting's
 * candidate sessions.
 */
type When = "unstarted" | "open" | "suspended" | "ended";

/**
 * Where a response case's save falls, each place of {@link When}: in the open session four draws in
 * six, shrinking toward it, else before the first session, or after the session was left, by its
 * suspension or by the end.
 */
const whenOf: Gen<When> = weighted<When>([
  [4, constant<When>("open")],
  [1, constant<When>("unstarted")],
  [1, map(boolean, (ended): When => (ended ? "ended" : "suspended"))],
]);

/**
 * A timed test's limits: its `max-time`, ten seconds on its root, so on its one part, late
 * submission allowed (the late test) or not (the timed test; Table 7.40.3,
 * `allow-late-submission`, its default false), with `budget`, the part's applied limit in
 * microseconds, the application's grant, never below the `max-time`.
 */
type TimedLimits = Readonly<{ budget: number; kind: "timed"; lateAllowed: boolean }>;

/**
 * A response case's test's time limits: none, the untimed test, or the timed ones'.
 */
type Limits = Readonly<{ kind: "untimed" }> | TimedLimits;

/**
 * The hour an untimed save may arrive in, in microseconds.
 */
const hourMicros = 3_600_000_000;

/**
 * A response case's limits: timed three draws in four, shrinking toward it, late submission allowed
 * or not, its applied limit the test's `max-time` with an additional testing time drawn
 * ({@link additionalOf}, applied by AfA PNP 3.0's one function); else untimed.
 */
const limitsOf: Gen<Limits> = weighted<Limits>([
  [
    3,
    (source) => ({
      budget: Number(budgetOf(allowanceAt(maxTimeSeconds, source.draw(additionalOf)))),
      kind: "timed",
      lateAllowed: source.draw(boolean),
    }),
  ],
  [1, constant<Limits>({ kind: "untimed" })],
]);

/**
 * The in-flight grace in microseconds ({@link inFlightGraceMicros}), as a response case's sketch
 * holds its instants.
 */
const graceMicros = Number(inFlightGraceMicros);

/**
 * How far a browser's reading of a response case's save may run either way of its session's
 * beginning, a day, in microseconds: a skewed clock, ahead of the database's or behind it.
 */
const skewMicros = 86_400_000_000;

/**
 * The first microsecond after its session's beginning at which a response case's save may arrive: a
 * microsecond after the last move before it (the entry for a save in the open session, and the
 * instant the entry would have had for one before any; the suspension a tenth in; the end's
 * unchanged suspension four tenths in), so the moved clock's instants follow the calls' order.
 *
 * @param when - Where the save falls.
 */
const earliestArrivalOf = (when: When) =>
  ({ ended: 4 * Number(tenth), open: 0, suspended: Number(tenth), unstarted: 0 })[when] + 1;

/**
 * When a response case's save arrives, by the database's stamp, in microseconds after its session's
 * beginning: in an untimed sitting, anywhere in the hour after its earliest; in a timed one, half
 * the draws at the edge of its time and the in-flight grace past it, its last microsecond or one on
 * either side, and the other half anywhere from its earliest to a minute past that edge.
 *
 * @param limits - The test's limits.
 * @param when - Where the save falls.
 */
const arrivalOf =
  (limits: Limits, when: When): Gen<number> =>
  (source) => {
    const earliest = earliestArrivalOf(when);
    if (limits.kind === "untimed") {
      return source.draw(int(earliest, earliest + hourMicros));
    }

    const edge = limits.budget + graceMicros;

    return source.draw(boolean)
      ? edge + source.draw(int(-1, 1))
      : source.draw(int(earliest, edge + 60_000_000));
  };

/**
 * A response case: where its save falls, its test's limits, and when the save arrives, by the
 * database's stamp, and when the browser read that it was given, each in microseconds after its
 * candidate session's beginning (for a save before any session, after the instant the entry would
 * have had, a second past the take).
 */
type ResponseCase = Readonly<{
  arrives: number;
  given: number;
  limits: Limits;
  name: string;
  when: When;
}>;

/**
 * Every response case: a save at any place among a sitting's candidate sessions, under any test's
 * limits, arriving at any instant its bounds allow and read by the browser at any instant up to a
 * day either way.
 */
const responseSpace: Gen<ResponseCase> = (source) => {
  const when = source.draw(whenOf);
  const limits = source.draw(limitsOf);
  const arrives = source.draw(arrivalOf(limits, when));
  const given = source.draw(int(-skewMicros, skewMicros));
  const tested =
    limits.kind === "untimed"
      ? "untimed"
      : `timed${limits.lateAllowed ? ", late submission allowed," : ""} by ${String(limits.budget)} µs`;

  return {
    arrives,
    given,
    limits,
    name: `a save ${when}, ${tested}, arriving at ${String(arrives)} µs and read at ${String(given)} µs`,
    when,
  };
};

/**
 * The test a response case's sitting takes, by its limits: the untimed test, the late test, or the
 * timed one.
 *
 * @param limits - The case's limits.
 */
const responseTestOf = (limits: Limits) => {
  if (limits.kind === "untimed") {
    return UNTIMED_TEST;
  }

  return limits.lateAllowed ? LATE_TEST : TIMED_TEST;
};

/**
 * What the table expects of a save: accepted, or refused, naming one of the laws it breaks, each by
 * the relation or check its refusal names.
 */
type ResponseExpected =
  | Readonly<{ kind: "accepted" | "unchanged" }>
  | Readonly<{
      kind: "refused";
      laws: readonly ("Test snapshot of its session" | "Shown before saved" | "Response in time")[];
    }>;

/**
 * The responses' table. A save outside the sitting's candidate sessions is refused by "Inside a
 * candidate session", whose target is `SessionSnapshot` (§2.2.1: "During each attempt the candidate
 * interacts with the item through one or more candidate sessions"), whatever its timing; one before
 * the sitting's first is also of a member never presented, which "Shown before saved" refuses
 * (target `PresentedMember`), and the refusal names either. In the
 * open one, a save arriving, by the database's stamp, past its timed session's deadline and the
 * in-flight grace is refused by "Response in time", unless the test allows late submission (Table
 * 7.40.3: "The allow-late-submission attribute regulates whether a candidate's response that is
 * beyond the max-time should still be accepted"); the browser's reading `given` decides nothing, so
 * a save it reads past the deadline that arrives within the grace is accepted. Every other save is
 * accepted. A save after the end writes nothing: the end, graded, submitted the member it saves,
 * so its item session takes no other attempt (`responseTarget`), and the save has no row for a law
 * to refuse.
 *
 * @param c - The case.
 */
const responseExpectedOf = (c: ResponseCase): ResponseExpected => {
  if (c.when === "unstarted") {
    return { kind: "refused", laws: ["Test snapshot of its session", "Shown before saved"] };
  }

  if (c.when === "ended") {
    return { kind: "unchanged" };
  }

  if (c.when !== "open") {
    return { kind: "refused", laws: ["Test snapshot of its session"] };
  }

  return c.limits.kind === "timed" &&
    !c.limits.lateAllowed &&
    c.arrives > c.limits.budget + graceMicros
    ? { kind: "refused", laws: ["Response in time"] }
    : { kind: "accepted" };
};

/**
 * The situations the responses' space must reach.
 */
const responseSituations = [
  "accepted in the open session",
  "accepted at the in-flight grace's last microsecond",
  "accepted past its deadline: late submission allowed",
  "accepted though the browser read it past its deadline: the database's stamp decides",
  "accepted though the browser's reading runs ahead of the database's stamp: no law relates the two clocks",
  "refused: Inside a candidate session",
  "unchanged: a save after the end, its member submitted",
  "refused: before the sitting's first candidate session",
  "refused: Response in time",
  "refused a microsecond past the in-flight grace",
  "standing: open",
  "standing: suspended",
  "standing: final",
  "an unchanged move reads back its standing",
] as const;

type ResponseSituation = (typeof responseSituations)[number];

/**
 * The situations a response case's save reaches, read off the case and what the table expects of
 * it.
 *
 * @param c - The case.
 * @param want - What the table expects of its save.
 */
const saveSituationsOf = (
  c: ResponseCase,
  want: ResponseExpected,
): readonly ResponseSituation[] => {
  if (c.when === "unstarted") {
    return ["refused: before the sitting's first candidate session"];
  }

  if (c.when !== "open") {
    return ["refused: Inside a candidate session"];
  }

  const timed: Option.Option<TimedLimits> =
    c.limits.kind === "timed" ? Option.some(c.limits) : Option.none();
  const strict = Option.filter(timed, (limits) => !limits.lateAllowed);
  const pastEdge = (limits: TimedLimits) => c.arrives - (limits.budget + graceMicros);
  if (want.kind === "refused") {
    return [
      "refused: Response in time",
      ...(Option.exists(strict, (limits) => pastEdge(limits) === 1)
        ? ["refused a microsecond past the in-flight grace" as const]
        : []),
    ];
  }

  return [
    "accepted in the open session",
    ...(Option.exists(strict, (limits) => pastEdge(limits) === 0)
      ? ["accepted at the in-flight grace's last microsecond" as const]
      : []),
    ...(Option.exists(timed, (limits) => limits.lateAllowed && pastEdge(limits) > 0)
      ? ["accepted past its deadline: late submission allowed" as const]
      : []),
    ...(Option.exists(strict, (limits) => c.given > limits.budget)
      ? [
          "accepted though the browser read it past its deadline: the database's stamp decides" as const,
        ]
      : []),
    ...(c.given > c.arrives
      ? [
          "accepted though the browser's reading runs ahead of the database's stamp: no law relates the two clocks" as const,
        ]
      : []),
  ];
};

/**
 * A program's standings, as its `standing` read-back gives them.
 *
 * @param reads - The program's read-backs.
 */
const standingsOf = (reads: Readonly<{ standing: Iterable<Readonly<{ standing: string }>> }>) =>
  Arr.fromIterable(reads.standing).map((row) => row.standing);

/**
 * One response case: a fresh child's sitting of the case's test, taken by the test runtime's own
 * take (`takeSitting`, its members' sessions and starts the take's) and, but for a save before its
 * first candidate session, entered at {@link SAVED}, the member the case saves ("Shown before
 * saved"), a timed sitting taken with its part's applied limit and, saving in the open session, the
 * candidate on screen from the entry (a beacon every presence grace), then suspended, or ended as
 * the case says, an attempt of {@link MEMBER}, presented, before the end, which nothing grades, so
 * the ended sitting waits on it and is not final; then a save of {@link SAVED} with no value,
 * arriving and given the case's times from the session's beginning, held to the table, and every
 * move's `standing` read-back to the sitting's standing after it. Every instant is the moved
 * clock's: the take at {@link clockStart}, the entry a second after it, each move between it and the
 * save a tenth of a second after the one before.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdResponse = (
  c: ResponseCase,
  child: string,
  note: (situation: ResponseSituation) => void,
) =>
  Effect.gen(function* hold() {
    const { at, db } = yield* clockedDb;
    const programs = storedProgramsOf(db);
    const sitting = { child, stage: toSittingKey(1n) };
    const taken =
      c.limits.kind === "timed"
        ? yield* takeTimedOf(responseTestOf(c.limits), sitting, {
            part: { kind: "budget", micros: BigInt(c.limits.budget) },
          })
        : yield* db.workload.takeSitting.once({
            facts: {},
            params: {
              ...sitting,
              package: PACKAGE,
              path: responseTestOf(c.limits),
              seed: DECISION,
            },
          });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    const began = clockStart + oneSecond;
    if (c.when !== "unstarted") {
      const entered = yield* at(
        began,
        db.workload.startTest.once({ facts: {}, params: { ...sitting, item: SAVED } }),
      );
      assert.deepStrictEqual<unknown>(
        {
          at: entryInstantsOf(entered.reads),
          kind: entered._tag,
          standing: standingsOf(entered.reads),
        },
        { at: [began], kind: "accepted", standing: ["open"] },
        `${c.name}: the entry at the instant the case states, the sitting open after it`,
      );
      note("standing: open");
    }

    if (c.when === "suspended") {
      const suspended = yield* at(
        began + tenth,
        db.workload.suspendTest.once({ facts: {}, params: sitting }),
      );
      assert.deepStrictEqual<unknown>(
        { kind: suspended._tag, standing: standingsOf(suspended.reads) },
        { kind: "accepted", standing: ["suspended"] },
        `${c.name}: the suspension, the sitting suspended after it`,
      );
      note("standing: suspended");
    }

    if (c.when === "ended") {
      const shown = yield* at(
        began + tenth,
        movedPresent(db, programs, { ...sitting, item: MEMBER }),
      );
      assert.strictEqual(shown._tag, "accepted", `${c.name}: the member presented`);

      const ended = yield* at(
        began + 3n * tenth,
        movedEndPart(db, programs, { ...sitting, by: "candidate", part: "part" }),
      );
      assert.deepStrictEqual<unknown>(
        { kind: ended._tag, standing: "reads" in ended ? standingsOf(ended.reads) : [] },
        { kind: "accepted", standing: ["final"] },
        `${c.name}: the end, graded in the same write, the sitting final after it`,
      );
      note("standing: final");

      const again = yield* at(
        began + 4n * tenth,
        db.workload.suspendTest.once({ facts: {}, params: sitting }),
      );
      assert.deepStrictEqual<unknown>(
        { kind: again._tag, standing: standingsOf(again.reads) },
        { kind: "unchanged", standing: ["final"] },
        `${c.name}: a suspension of the final sitting writes nothing and reads back its standing`,
      );
      note("an unchanged move reads back its standing");
    }

    if (c.when === "open" && c.limits.kind === "timed") {
      yield* beaconsBetween(sitting, began + presenceGraceMicros, began + BigInt(c.arrives));
    }

    const values = yield* cellRowsOf(new Map());
    const given = toBrowserReading(began + BigInt(c.given));
    const saved = yield* Effect.result(
      at(
        began + BigInt(c.arrives),
        Effect.gen(function* anchored() {
          return yield* db.workload.saveTestItem.once({
            facts: {},
            params: {
              ...sitting,
              given,
              item: SAVED,
              ...values,
              ...(yield* saveAnchorOf(
                db.workload.answerInputs.once({
                  facts: {},
                  params: { child: sitting.child, item: SAVED, stage: sitting.stage },
                }),
              )),
            },
          });
        }),
      ),
    );
    const want = responseExpectedOf(c);
    for (const situation of saveSituationsOf(c, want)) {
      note(situation);
    }

    if (want.kind === "refused") {
      assert.isTrue(
        Result.isFailure(saved) &&
          saved.failure._tag === "refused" &&
          refusedBy(saved.failure.refused, want.laws),
        `${c.name}: refused by one of ${want.laws.join(", ")}, got ${Formatter.format(saved)}`,
      );

      return;
    }

    if (want.kind === "unchanged") {
      assert.strictEqual(
        Result.isSuccess(saved) ? saved.success._tag : "failed",
        "unchanged",
        `${c.name}: a save after the end writes nothing, its member submitted`,
      );
      note("unchanged: a save after the end, its member submitted");

      return;
    }

    const outcome = Result.getOrThrow(saved);
    assert.deepStrictEqual<unknown>(
      { kind: outcome._tag, standing: standingsOf(outcome.reads) },
      { kind: "accepted", standing: ["open"] },
      `${c.name}: the save, the sitting still open after it`,
    );
  });

/**
 * The words a controls case's texts are made of, in order: a text of `n` words is the first `n` of
 * them, ending in a full stop, so "A push." holds two and "A push moves the cart." all five.
 */
const controlWords = ["A", "push", "moves", "the", "cart"] as const;

/**
 * The words {@link wordMinimum} requires of a whole string: `\S+`, then `(\s+\S+){2,}`, three or
 * more, so a text of two is short of it and one of three is the least within it.
 */
const minimumWords = 3;

/**
 * A controls case's text: the first `words` of {@link controlWords}, joined by single spaces and
 * ending in a full stop.
 *
 * @param words - How many words it holds, from one to all of {@link controlWords}.
 */
const controlTextOf = (words: number) => `${controlWords.slice(0, words).join(" ")}.`;

/**
 * The longest text a controls case gives, every word of {@link controlWords}, within
 * {@link wordMinimum}, which the showing cases answer too.
 */
const controlTexts = { long: controlTextOf(controlWords.length) } as const;

/**
 * An item ref of the controls test a case acts on: every member but {@link SAVED}, which no case
 * presents.
 */
type ControlRef = typeof MEMBER_REF | typeof ESSAY_REF | typeof DRAFT_REF;

/**
 * A move of a controls case in the sitting's open candidate session: a presentation of a member,
 * or a save or an answer of a text of `words` words, each only of a member presented before it, as
 * "Shown before saved" requires of a save and "In turn" of an attempt.
 */
type ControlMove =
  | Readonly<{ kind: "present"; ref: ControlRef }>
  | Readonly<{ kind: "save" | "answer"; ref: ControlRef; words: number }>;

type ControlsCase = Readonly<{ name: string; moves: readonly ControlMove[] }>;

/**
 * The document of each item ref a controls case acts on, its item session's path.
 */
const controlPaths = {
  [DRAFT_REF]: DRAFT_MIN,
  [ESSAY_REF]: ESSAY_MIN,
  [MEMBER_REF]: MEMBER_MIN,
} as const satisfies Record<ControlRef, string>;

/**
 * The declarations a controls item's save is read back by: its one text response, `RESPONSE`.
 */
const textDeclarations = [
  { type: { base: "string", cardinality: "single" }, variable: "RESPONSE" },
] as const;

/**
 * The members a controls case acts on: the controls test's own, in its order, but {@link SAVED},
 * so each pair of validate-responses and max-attempts its item refs write is a member's.
 */
const controlRefs = controlsMembers
  .map(({ ref }) => ref)
  .filter((ref): ref is ControlRef => ref !== SAVED);

/**
 * The most responses a member's own run holds in a controls case.
 */
const controlResponses = 4;

/**
 * The controls search's floor stream, a quarter of the 32 rotating cases it stated before its
 * rotating stream ran to its bound.
 */
const controlsFloor = 8;

/**
 * The most cases the controls search's steered phase draws to reach a situation its floor stream
 * missed.
 */
const controlsSteered = 32;

/**
 * A controls case's name: each of its moves in order, or the start alone where it makes none.
 *
 * @param moves - The case's moves.
 */
const controlsNameOf = (moves: readonly ControlMove[]) =>
  moves.length === 0
    ? "the start alone"
    : moves
        .map((move) =>
          move.kind === "present"
            ? `present ${move.ref}`
            : `${move.kind} ${move.ref} ${String(move.words)} words`,
        )
        .join(", ");

/**
 * A save or an answer of a member, equally often, of a text of one word to every word of
 * {@link controlWords}.
 *
 * @param ref - The member.
 */
const responseOf =
  (ref: ControlRef): Gen<ControlMove> =>
  (source) => ({
    kind: source.draw(boolean) ? "answer" : "save",
    ref,
    words: source.draw(int(1, controlWords.length)),
  });

/**
 * A member's own run in a controls case: none to {@link controlResponses} of its responses
 * ({@link responseOf}); {@link MEMBER_REF}'s from the start, which presents it, and every other
 * member's after its presentation, three draws in four, or none, a member never presented.
 *
 * @param ref - The member.
 */
const runOf =
  (ref: ControlRef): Gen<readonly ControlMove[]> =>
  (source) => {
    const presented = ref === MEMBER_REF || source.draw(int(0, 3)) > 0;
    if (!presented) {
      return [];
    }

    const responses = source.draw(array(responseOf(ref), { max: controlResponses, min: 0 }));

    return ref === MEMBER_REF ? responses : [{ kind: "present", ref }, ...responses];
  };

/**
 * A controls case of each member's own run, `runFor` its member: the runs interleaved in a drawn
 * order, each keeping its own, so every move on a member follows its presentation ("Shown before
 * saved", "In turn"); and a response to a member the candidate is not on, the one last presented,
 * follows the candidate's move back to it one draw in two, else is given from where the candidate
 * is, which a nonlinear part allows. Each draw shrinks toward fewer moves, the first member and the
 * shortest text.
 *
 * @param runFor - Each member's run.
 */
const controlsCaseOf =
  (runFor: (ref: ControlRef) => Gen<readonly ControlMove[]>): Gen<ControlsCase> =>
  (source) => {
    const runs = controlRefs.map((ref) => source.draw(runFor(ref)));
    const taken = runs.map(() => 0);
    const total = runs.reduce((count, run) => count + run.length, 0);
    const moves: ControlMove[] = [];
    let current: ControlRef = MEMBER_REF;
    for (let step = 0; step < total; step += 1) {
      const open = runs.flatMap((run, at) => (Arr.getUnsafe(taken, at) < run.length ? [at] : []));
      const at = Arr.getUnsafe(open, source.draw(int(0, open.length - 1)));
      const move = Arr.getUnsafe(Arr.getUnsafe(runs, at), Arr.getUnsafe(taken, at));
      taken[at] = Arr.getUnsafe(taken, at) + 1;
      const returns = move.kind !== "present" && move.ref !== current && source.draw(boolean);
      if (returns) {
        moves.push({ kind: "present", ref: move.ref });
      }

      if (returns || move.kind === "present") {
        current = move.ref;
      }

      moves.push(move);
    }

    return { moves, name: controlsNameOf(moves) };
  };

/**
 * Any controls case: every member of {@link controlRefs} its own run ({@link runOf}),
 * interleaved ({@link controlsCaseOf}).
 */
const controlsSpace: Gen<ControlsCase> = controlsCaseOf(runOf);

/**
 * A text within {@link wordMinimum}: {@link minimumWords} words to every word of
 * {@link controlWords}.
 */
const validWords = int(minimumWords, controlWords.length);

/**
 * A text short of {@link wordMinimum}: one word to one fewer than {@link minimumWords}.
 */
const shortWords = int(1, minimumWords - 1);

/**
 * The essay's run ending as `ending` draws it, after a run of its own ({@link runOf}): the
 * essay is the member under max-attempts 0, whose attempt after each the rarer situations read.
 *
 * @param ending - The responses the run ends with.
 */
const essayEndingIn = (ending: Gen<readonly ControlMove[]>) =>
  controlsCaseOf((ref) =>
    ref === ESSAY_REF
      ? (source) => [
          { kind: "present", ref },
          ...source.draw(array(responseOf(ref), { max: controlResponses, min: 0 })),
          ...source.draw(ending),
        ]
      : runOf(ref),
  );

/**
 * The cases a steered case draws instead where its turn aims at a situation the plain space
 * reaches least often, each a case constructed to reach it from the same parts: the essay's run
 * ending in two valid answers, or in a valid answer and then a save; and the draft's, the member
 * under validate-responses and max-attempts 1, a short save alone.
 */
const controlsAims = {
  "an unlimited member answered again": essayEndingIn((source) => [
    { kind: "answer", ref: ESSAY_REF, words: source.draw(validWords) },
    { kind: "answer", ref: ESSAY_REF, words: source.draw(validWords) },
  ]),
  "the end submits an invalid save of a validated member, unvalidated": controlsCaseOf((ref) =>
    ref === DRAFT_REF
      ? (source) => [
          { kind: "present", ref },
          { kind: "save", ref, words: source.draw(shortWords) },
        ]
      : runOf(ref),
  ),
  "the end submits an unlimited member saved since its last attempt": essayEndingIn((source) => [
    { kind: "answer", ref: ESSAY_REF, words: source.draw(validWords) },
    { kind: "save", ref: ESSAY_REF, words: source.draw(int(1, controlWords.length)) },
  ]),
} as const;

/**
 * What the controls test's item refs write of each member: whether its own control sets
 * validate-responses true, and whether it sets max-attempts 0 (QTI 3.0.1 Tables 7.19.7 and 7.19.1).
 */
const controlsOf = {
  [DRAFT_REF]: { unlimited: false, validated: true },
  [ESSAY_REF]: { unlimited: true, validated: true },
  [MEMBER_REF]: { unlimited: false, validated: false },
} as const satisfies Record<ControlRef, Readonly<{ unlimited: boolean; validated: boolean }>>;

/**
 * Each control ref's document.
 */
const controlPathOf = {
  [DRAFT_REF]: DRAFT_MIN,
  [ESSAY_REF]: ESSAY_MIN,
  [MEMBER_REF]: MEMBER_MIN,
} as const satisfies Record<ControlRef, string>;

/**
 * An attempt's response as the rule states it: the words of its text, or `default` where the end
 * submitted the member at its defaults, its response NULL.
 */
type SubmittedText = number | "default";

/**
 * What a controls move answers: a write accepted; a save of a session that takes no other attempt
 * writes no save, its sign of presence alone (`signed`, {@link signedAlone}); an answer to one
 * reads no session, `closed`; and an answer its validated member's admission refuses (§7.19.7),
 * `refused`, each of the last two writing nothing.
 */
type ControlOutcome = "accepted" | "closed" | "refused" | "signed";

/**
 * What the rule gives a move: its outcome, and the situations of the rule it reaches.
 */
type ControlVerdict = Readonly<{
  verdict: ControlOutcome;
  reaches: readonly ControlsSituation[];
}>;

/**
 * What the rule gives a controls case: each move's verdict, every member's attempts after the end,
 * in order, and the situations the end reaches.
 */
type ControlsExpected = Readonly<{
  moves: readonly ControlVerdict[];
  attempts: Readonly<Record<ControlRef | typeof SAVED, readonly SubmittedText[]>>;
  ends: readonly ControlsSituation[];
}>;

/**
 * What the end does to one member: its attempts after the end, in order, and the situations it
 * reaches.
 */
type ClosedMember = Readonly<{
  attempts: readonly SubmittedText[];
  reaches: readonly ControlsSituation[];
}>;

/**
 * A member's state as the rule folds a case's moves: whether it was presented, the words of its
 * attempts, its latest save, and whether that save came after its last attempt.
 */
interface MemberState {
  readonly attempts: number[];
  latest: Option.Option<number>;
  presented: boolean;
  since: boolean;
}

/**
 * A member's state at the sitting's start: presented there or not, with no attempt and no save.
 *
 * @param presented - Whether the start presents it.
 */
const freshMember = (presented: boolean): MemberState => ({
  attempts: [],
  latest: Option.none(),
  presented,
  since: false,
});

/**
 * A situation where it holds, none where it does not.
 *
 * @param holds - Whether the move or the end reaches it.
 * @param situation - The situation.
 */
const reachedWhere = (holds: boolean, situation: ControlsSituation): readonly ControlsSituation[] =>
  holds ? [situation] : [];

/**
 * The controls' rule, a fold over the case's moves of each member's state (presented, its
 * attempts, its latest save, and whether that save came after its last attempt):
 *
 * - A presentation is accepted, and submits nothing: "navigation" in a nonlinear part moves the
 *   candidate, and an attempt ends "only ... in direct response to a user action or in response to
 *   some expected event, such as the end of a test" (§2.2.4), a submission.
 * - A member takes a response while its attempt is in progress: under max-attempts 1, until its one
 *   attempt (Table 7.19.1; "Once in the closed state the values of the response variables are
 *   fixed", §2.2.1), and under max-attempts 0, always ("A value of 0 indicates no limit"). An
 *   answer of a member that takes none writes nothing; a save of one writes no save, and is still
 *   the candidate on screen, a sign of presence alone ({@link signedAlone}).
 * - An answer is the candidate's submission: a validated member's is accepted only where its text is
 *   valid, {@link minimumWords} words or more by its `pattern-mask` ("the candidates are not
 *   allowed to submit the item until they have provided valid responses for all interactions",
 *   Table 7.19.7), and an unvalidated member's whatever its text (tier (b) of admission holds only
 *   under validate-responses). A save is no submission, and is never held to it.
 * - The end submits, unvalidated, every presented member whose attempt is in progress: one with no
 *   attempt from its latest save, or at its defaults where it has none (Table 7.19.6), and an
 *   unlimited member saved since its last attempt from that save; never a member never presented,
 *   whose "response variable remains NULL" (Table 5.115).
 *
 * @param c - The case.
 */
const controlsExpectedOf = (c: ControlsCase): ControlsExpected => {
  const state: Record<ControlRef, MemberState> = {
    [DRAFT_REF]: freshMember(false),
    [ESSAY_REF]: freshMember(false),
    [MEMBER_REF]: freshMember(true),
  };
  const takes = (ref: ControlRef) => controlsOf[ref].unlimited || state[ref].attempts.length === 0;
  const moves = c.moves.map((move): ControlVerdict => {
    const member = state[move.ref];
    if (move.kind === "present") {
      member.presented = true;

      return { reaches: ["a presentation submits nothing"], verdict: "accepted" };
    }

    if (!takes(move.ref)) {
      return {
        reaches: [
          move.kind === "save"
            ? "a limited member's save after its attempt writes no save, its sign alone"
            : "a limited member's second answer writes nothing",
        ],
        verdict: move.kind === "save" ? "signed" : "closed",
      };
    }

    if (move.kind === "save") {
      member.latest = Option.some(move.words);
      member.since = true;

      return { reaches: [], verdict: "accepted" };
    }

    const { validated } = controlsOf[move.ref];
    const valid = move.words >= minimumWords;
    if (validated && !valid) {
      return {
        reaches: ["a validated member's invalid answer writes nothing"],
        verdict: "refused",
      };
    }

    const again = member.attempts.length > 0;
    member.attempts.push(move.words);
    member.since = false;

    return {
      reaches: [
        ...reachedWhere(validated, "a validated member's valid answer is accepted"),
        ...reachedWhere(
          validated && move.words === minimumWords,
          "a validated member's answer of exactly the minimum's words is accepted",
        ),
        ...reachedWhere(!validated && !valid, "an unvalidated member's invalid answer is accepted"),
        ...reachedWhere(again, "an unlimited member answered again"),
      ],
      verdict: "accepted",
    };
  });
  const closed = (ref: ControlRef): ClosedMember => {
    const member = state[ref];
    const submitted = Option.getOrElse(member.latest, (): SubmittedText => "default");
    const submits =
      member.presented &&
      (member.attempts.length === 0 || (controlsOf[ref].unlimited && member.since));
    if (!submits) {
      return { attempts: member.attempts, reaches: [] };
    }

    return {
      attempts: [...member.attempts, submitted],
      reaches: [
        ...reachedWhere(
          submitted === "default",
          "the end submits a presented member at its defaults",
        ),
        ...reachedWhere(
          member.attempts.length > 0,
          "the end submits an unlimited member saved since its last attempt",
        ),
        ...reachedWhere(
          controlsOf[ref].validated &&
            member.attempts.length === 0 &&
            submitted !== "default" &&
            submitted < minimumWords,
          "the end submits an invalid save of a validated member, unvalidated",
        ),
      ],
    };
  };
  const ends = {
    [DRAFT_REF]: closed(DRAFT_REF),
    [ESSAY_REF]: closed(ESSAY_REF),
    [MEMBER_REF]: closed(MEMBER_REF),
  };

  return {
    attempts: {
      [DRAFT_REF]: ends[DRAFT_REF].attempts,
      [ESSAY_REF]: ends[ESSAY_REF].attempts,
      [MEMBER_REF]: ends[MEMBER_REF].attempts,
      [SAVED]: [],
    },
    ends: [...ends[MEMBER_REF].reaches, ...ends[ESSAY_REF].reaches, ...ends[DRAFT_REF].reaches],
    moves,
  };
};

/**
 * The situations the controls' space must reach, each a branch of the rule.
 */
const controlsSituations = [
  "a validated member's invalid answer writes nothing",
  "a validated member's valid answer is accepted",
  "a validated member's answer of exactly the minimum's words is accepted",
  "an unvalidated member's invalid answer is accepted",
  "an unlimited member answered again",
  "a limited member's second answer writes nothing",
  "a limited member's save after its attempt writes no save, its sign alone",
  "a presentation submits nothing",
  "the end submits an invalid save of a validated member, unvalidated",
  "the end submits an unlimited member saved since its last attempt",
  "the end submits a presented member at its defaults",
  "the end submits nothing of a member never presented",
] as const;

type ControlsSituation = (typeof controlsSituations)[number];

/**
 * The situations a case reaches, read from the branches of the rule its moves and its end take:
 * {@link SAVED}, which no case presents, is a member never presented in every case.
 *
 * @param expected - What the rule gives the case.
 */
const controlsSituationsOf = (expected: ControlsExpected): readonly ControlsSituation[] =>
  Arr.dedupe<readonly ControlsSituation[]>([
    "the end submits nothing of a member never presented",
    ...expected.moves.flatMap(({ reaches }) => reaches),
    ...expected.ends,
  ]);

/**
 * One controls case: a fresh child's sitting of the controls test, taken by the test runtime's own
 * take (`takeSitting`), entered, which presents {@link MEMBER_REF}; then each move through the test
 * runtime's own programs, its outcome held to the rule, and the child's attempts after a
 * presentation held to be the attempts before it; then the end, graded in its write (the graded
 * calls' `endPart`), and every member's attempts, in their order, held to the rule, each by the
 * string its snapshot holds, none where the end submitted it at its default.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdControls = (
  c: ControlsCase,
  child: string,
  note: (situation: ControlsSituation) => void,
) =>
  Effect.gen(function* hold() {
    const expected = controlsExpectedOf(c);
    for (const situation of controlsSituationsOf(expected)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const calls = yield* gradedCalls;
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: CONTROLS_TEST, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: MEMBER_REF },
    });
    assert.strictEqual(entered._tag, "accepted", `${c.name}: the entry`);

    const began = Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at;

    const attemptCount = Effect.map(
      db.workload.attemptsOf.once({ facts: {}, params: { child } }),
      (rows) => Arr.fromIterable(rows).length,
    );

    for (const [i, [move, { verdict: want }]] of Arr.zip(c.moves, expected.moves).entries()) {
      const what = `${c.name}: move ${String(i + 1)}, ${move.kind} ${move.ref}${move.kind === "present" ? "" : ` of ${String(move.words)} words`}`;
      if (move.kind === "present") {
        const before = yield* attemptCount;
        const presented = yield* calls.present({ ...sitting, item: move.ref });
        assert.strictEqual(presented._tag, want, what);
        assert.strictEqual(yield* attemptCount, before, `${what}: submits nothing`);
      } else {
        const responses = stringResponse(controlTextOf(move.words));
        const given = toBrowserReading(began);
        const outcome =
          move.kind === "save"
            ? yield* db.workload.saveTestItem.once({
                facts: {},
                params: {
                  ...sitting,
                  given,
                  item: move.ref,
                  ...(yield* cellRowsOf(responses)),
                  ...(yield* saveAnchorOf(
                    db.workload.answerInputs.once({
                      facts: {},
                      params: { child: sitting.child, item: move.ref, stage: sitting.stage },
                    }),
                  )),
                },
              })
            : yield* calls.answer(
                { ...sitting, given, item: move.ref, next: [] },
                { kind: "posted", values: responses },
              );
        if (want === "signed") {
          assert.isTrue(
            signedAlone(outcome),
            `${what}: its sign of presence alone, got ${Formatter.format(outcome)}`,
          );
        } else {
          assert.strictEqual(outcome._tag, want, what);
        }
        if (move.kind === "save" && want === "accepted") {
          const sittings = Arr.fromIterable(
            yield* db.workload.savesOf.once({ facts: {}, params: { child } }),
          );
          const latest = Option.getOrThrow(
            Arr.findFirst(
              sittings.flatMap(({ saves }) => Arr.fromIterable(saves)),
              ({ path }) => path === controlPaths[move.ref],
            ),
          );
          assert.deepStrictEqual<unknown>(
            yield* valuesOf(textDeclarations, latest),
            responses,
            `${what}: its latest save reads back as it was saved (savedRowsOf)`,
          );
        }
      }
    }

    const ended = yield* calls.endPart({ ...sitting, by: "candidate", part: "part" });
    assert.strictEqual(ended._tag, "accepted", `${c.name}: the engine's close, graded`);

    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    );
    const submittedSaves = Arr.fromIterable(
      yield* db.workload.submittedSavesOf.once({ facts: {}, params: { child } }),
    );
    const strings = stringsOf(
      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
    );
    const wordsOf = (value: string): SubmittedText => {
      const words = value.split(" ").length;

      return controlTextOf(words) === value
        ? words
        : assert.fail(`${c.name}: an attempt of ${value}`);
    };
    const submittedOf = (path: string) =>
      attempts
        .filter((row) => row.package === PACKAGE && row.path === path)
        .map((row): SubmittedText => {
          const held = strings.filter(
            (value) =>
              value.path === path &&
              value.stage === row.stage &&
              value.at === submittedAtOf(submittedSaves, row) &&
              value.variable === "RESPONSE",
          );

          return held.length === 0 ? "default" : wordsOf(Option.getOrThrow(Arr.head(held)).value);
        });
    assert.deepStrictEqual<unknown>(
      {
        [DRAFT_REF]: submittedOf(controlPathOf[DRAFT_REF]),
        [ESSAY_REF]: submittedOf(controlPathOf[ESSAY_REF]),
        [MEMBER_REF]: submittedOf(controlPathOf[MEMBER_REF]),
        [SAVED]: submittedOf(OTHER),
      },
      expected.attempts,
      `${c.name}: every member's attempts, in order, after the end`,
    );
  });

/**
 * A move of a shown case on the open essay, in the shown test's open candidate session:
 * its presentation, or a save of {@link shownText}.
 */
type ShownMove = "present" | "save";

type ShownCase = Readonly<{ name: string; moves: readonly ShownMove[] }>;

/**
 * The text every shown case's save gives.
 */
const shownText = "A push moves the cart.";

/**
 * The most moves a shown case makes before its end.
 */
const shownMoves = 3;

/**
 * A move on the essay: its presentation, or a save, shrinking toward the presentation.
 */
const shownMove: Gen<ShownMove> = map(boolean, (saves): ShownMove => (saves ? "save" : "present"));

/**
 * Every shown case: each run of none to {@link shownMoves} presentations and saves of the essay,
 * then the end, the start presenting {@link MEMBER}.
 */
const shownSpace: Gen<ShownCase> = map(
  array(shownMove, { max: shownMoves, min: 0 }),
  (moves): ShownCase => ({
    moves,
    name: moves.length === 0 ? "the essay never moved" : `the essay: ${moves.join(", ")}`,
  }),
);

/**
 * What the shown rule gives a case: each move's verdict, each member's attempts after the end (its
 * saved text, or `default` where the end submitted it unsaved), each attempt's status, and whether
 * the sitting is final.
 */
type ShownExpected = Readonly<{
  moves: readonly ("accepted" | "refused")[];
  attempts: Readonly<Record<typeof MEMBER | typeof OPEN_REF, readonly ("saved" | "default")[]>>;
  statuses: Readonly<Record<typeof MEMBER | typeof OPEN_REF, readonly string[]>>;
  final: boolean;
  awaiting: boolean;
}>;

/**
 * The essay as the shown rule folds a case's moves: whether it was presented, and whether it holds
 * a save.
 */
type ShownState = Readonly<{ presented: boolean; saved: boolean }>;

/**
 * The shown rule, a fold over the case's moves of whether the essay was presented and whether it
 * holds a save:
 *
 * - A save of a member never presented is refused by "Shown before saved": an item session is in its
 *   initial state "before the delivery has taken place" (§2.2.1), and the candidate sets its
 *   response variables only in the interacting state, in which "The body must be presented to the
 *   candidate" (§2.3). A save of a presented member is accepted.
 * - The end of a simultaneous part submits every presented member, from its latest save, or at its
 *   defaults where it has none (Tables 5.159.5, 7.19.6), and none never presented, whose "response
 *   variable remains NULL" (Table 5.115).
 * - Every attempt the end writes is graded in the end's own write, so each is `final` (Results
 *   Reporting, Table 2.7.7): the essay's, whose processing sets nothing, and the member's alike. A
 *   sitting is final once ended with no attempt pending, so it is final at its end, and awaits no
 *   evaluation (ended and not final) then or before.
 *
 * @param c - The case.
 */
const shownExpectedOf = (c: ShownCase): ShownExpected => {
  const [essay, moves] = Arr.mapAccum(
    c.moves,
    { presented: false, saved: false },
    (held: ShownState, move): readonly [ShownState, "accepted" | "refused"] => {
      if (move === "present") {
        return [{ ...held, presented: true }, "accepted"];
      }

      return held.presented ? [{ ...held, saved: true }, "accepted"] : [held, "refused"];
    },
  );

  return {
    attempts: {
      [MEMBER]: ["default"],
      [OPEN_REF]: essay.presented ? [essay.saved ? "saved" : "default"] : [],
    },
    awaiting: false,
    final: true,
    moves,
    statuses: {
      [MEMBER]: ["final"],
      [OPEN_REF]: essay.presented ? ["final"] : [],
    },
  };
};

/**
 * The situations the shown space must reach.
 */
const shownSituations = [
  "a save of a member never presented is refused, and stores nothing",
  "a presented member's save is submitted at the end",
  "a presented member never saved is submitted at its defaults",
  "a member never presented has no attempt",
  "every attempt the end writes is graded with it, and its sitting is final and awaits no evaluation",
] as const;

type ShownSituation = (typeof shownSituations)[number];

/**
 * The situations a case reaches, read from the rule's verdicts.
 *
 * @param expected - The rule's verdicts.
 */
const shownSituationsOf = (expected: ShownExpected) => {
  const reached = new Set<ShownSituation>();
  if (expected.moves.includes("refused")) {
    reached.add("a save of a member never presented is refused, and stores nothing");
  }

  const essay = expected.attempts[OPEN_REF];
  if (essay.includes("saved")) {
    reached.add("a presented member's save is submitted at the end");
  }

  if (essay.includes("default")) {
    reached.add("a presented member never saved is submitted at its defaults");
  }

  if (essay.length === 0) {
    reached.add("a member never presented has no attempt");
  }

  reached.add(
    "every attempt the end writes is graded with it, and its sitting is final and awaits no evaluation",
  );

  return [...reached];
};

/**
 * One shown case: a fresh child's sitting of the shown test, taken by the test runtime's own take
 * (`takeSitting`), entered, which presents {@link MEMBER}; then each move on the essay through the
 * test runtime's own programs (the graded `present`, `saveTestItem`), its outcome held to the rule,
 * a refused save to name "Shown before saved" and to leave the essay with no save; then the end,
 * graded in its write (the graded calls' `endPart`), and each member's attempts, their statuses,
 * the sitting's finality and whether it awaits evaluation (`AwaitingEvaluation`, held to the
 * complement of `SettledSitting` on the ended sitting) held to the rule.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdShown = (c: ShownCase, child: string, note: (situation: ShownSituation) => void) =>
  Effect.gen(function* hold() {
    const expected = shownExpectedOf(c);
    for (const situation of shownSituationsOf(expected)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const calls = yield* gradedCalls;
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: SHOWN_TEST, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: MEMBER },
    });
    assert.strictEqual(entered._tag, "accepted", `${c.name}: the entry`);

    const began = Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at;
    const essaySaves = Effect.map(
      db.workload.savesOf.once({ facts: {}, params: { child } }),
      (sittings) =>
        Arr.fromIterable(sittings)
          .flatMap(({ saves }) => Arr.fromIterable(saves))
          .filter(({ path }) => path === OPEN),
    );

    for (const [i, move] of c.moves.entries()) {
      const want = expected.moves[i];
      const what = `${c.name}: move ${String(i + 1)}, ${move} the essay`;
      if (move === "present") {
        const presented = yield* calls.present({ ...sitting, item: OPEN_REF });
        assert.strictEqual(presented._tag, want, what);
      } else {
        const values = yield* cellRowsOf(stringResponse(shownText));
        const anchorRows = yield* saveAnchorOf(
          db.workload.answerInputs.once({
            facts: {},
            params: { child: sitting.child, item: OPEN_REF, stage: sitting.stage },
          }),
        );
        const outcome = yield* Effect.result(
          db.workload.saveTestItem.once({
            facts: {},
            params: {
              ...sitting,
              given: toBrowserReading(began),
              item: OPEN_REF,
              ...values,
              ...anchorRows,
            },
          }),
        );
        if (want === "refused") {
          assert.isTrue(
            Result.isFailure(outcome) &&
              outcome.failure._tag === "refused" &&
              refusedLawsOf(outcome.failure.refused).some(
                ({ law }) =>
                  law.kind === "contained" &&
                  law.from.relation === "SavedMember" &&
                  law.to.relation === "PresentedMember",
              ),
            `${what}: refused by "Shown before saved", got ${Formatter.format(outcome)}`,
          );
          assert.deepStrictEqual<unknown>(
            yield* essaySaves,
            [],
            `${what}: the refused save stores nothing`,
          );
        } else {
          assert.strictEqual(Result.getOrThrow(outcome)._tag, want, what);
        }
      }
    }

    const awaitingNow = Effect.map(
      db.workload.awaitingEvaluationsOf.once({ facts: {}, params: { child } }),
      (rows) => Arr.fromIterable(rows).some((row) => row.stage === sitting.stage),
    );
    const unsettledNow = Effect.map(
      db.workload.settledSittingsOf.once({ facts: {}, params: { child } }),
      (rows) => !Arr.fromIterable(rows).some((row) => row.stage === sitting.stage),
    );
    assert.isFalse(yield* awaitingNow, `${c.name}: an open sitting awaits no evaluation`);

    const ended = yield* calls.endPart({ ...sitting, by: "candidate", part: "part" });
    assert.strictEqual(ended._tag, "accepted", `${c.name}: the engine's close, graded`);

    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    );
    const submittedSaves = Arr.fromIterable(
      yield* db.workload.submittedSavesOf.once({ facts: {}, params: { child } }),
    );
    const strings = stringsOf(
      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
    );
    const statuses = Arr.fromIterable(
      yield* db.workload.statusesOf.once({ facts: {}, params: { child } }),
    );
    const finals = Arr.fromIterable(
      yield* db.workload.finalsOf.once({ facts: {}, params: { child } }),
    );
    const submittedOf = (path: string) =>
      attempts
        .filter((row) => row.package === PACKAGE && row.path === path)
        .map((row) => {
          const held = strings.filter(
            (value) =>
              value.path === path &&
              value.stage === row.stage &&
              value.at === submittedAtOf(submittedSaves, row) &&
              value.variable === "RESPONSE",
          );

          if (held.length === 0) {
            return "default";
          }

          return Option.getOrThrow(Arr.head(held)).value === shownText
            ? "saved"
            : assert.fail(`${c.name}: an attempt of ${Formatter.format(held)}`);
        });
    const statusesAt = (path: string) =>
      statuses
        .filter((row) => row.package === PACKAGE && row.path === path)
        .map((row) => row.status);
    const awaiting = yield* awaitingNow;
    assert.deepStrictEqual<unknown>(
      {
        attempts: { [MEMBER]: submittedOf(SHORT), [OPEN_REF]: submittedOf(OPEN) },
        awaiting,
        final: finals.some((row) => row.stage === sitting.stage),
        statuses: { [MEMBER]: statusesAt(SHORT), [OPEN_REF]: statusesAt(OPEN) },
      },
      {
        attempts: expected.attempts,
        awaiting: expected.awaiting,
        final: expected.final,
        statuses: expected.statuses,
      },
      `${c.name}: every member's attempts and their statuses after the end, whether the sitting is final, and whether it awaits evaluation`,
    );
    assert.strictEqual(
      awaiting,
      yield* unsettledNow,
      `${c.name}: an ended sitting awaits evaluation exactly where it is not settled (SettledSitting: ended, no attempt not final)`,
    );
  });

/**
 * A test that names its members, in order: the shown test's, or a linear test's.
 */
type EntryTest = typeof SHOWN_TEST | typeof LINEAR_TEST | typeof LINEAR_TOGETHER_TEST;

/**
 * A member of an entry test, by its item ref.
 */
type EntryMember = typeof MEMBER | typeof SAVED | typeof OPEN_REF;

/**
 * The item ref no entry test holds.
 */
const NOBODY = "nobody";

/**
 * An entry of an entry case: at the member an item ref names (`startTest` or `resumeTest` bound
 * to `namedEntries`), or where its candidate left the sitting (`startTest` bound to
 * `firstEntries` at the first entry, `resumeTest` bound to `lastEntries` after it).
 */
type Entry =
  | Readonly<{ kind: "named"; item: EntryMember | typeof NOBODY }>
  | Readonly<{ kind: "resumed" }>;

const enteredAt = (item: EntryMember | typeof NOBODY): Entry => ({ item, kind: "named" });

const resumedEntry: Entry = { kind: "resumed" };

/**
 * An entry case: a fresh child's sitting of `test`, entered as each of `entries` says, in order,
 * the sitting suspended between each two; then, where every entry was accepted, a save of the
 * member the last one presented.
 */
type EntryCase = Readonly<{ name: string; test: EntryTest; entries: readonly Entry[] }>;

/**
 * Each entry test's members, in its order.
 */
const entryMembers = {
  [LINEAR_TEST]: [MEMBER, SAVED],
  [LINEAR_TOGETHER_TEST]: [MEMBER, SAVED],
  [SHOWN_TEST]: [MEMBER, OPEN_REF],
} as const satisfies Record<EntryTest, readonly EntryMember[]>;

/**
 * Each entry test member's item document, its item session's path.
 */
const entryDocuments = {
  [MEMBER]: SHORT,
  [OPEN_REF]: OPEN,
  [SAVED]: OTHER,
} as const satisfies Record<EntryMember, string>;

/**
 * The most entries a case makes: three, the longest walk any rule of the entries reads, a start,
 * a move on and a move back ("Linear never back" in a simultaneous part, whose moving on submits
 * nothing).
 */
const mostEntries = 3;

/**
 * A law an entry breaks: "Linear in order" or "In turn", by the relations its containment reads,
 * or "Linear never back", by its check.
 */
type EntryLaw =
  | Readonly<{ kind: "contained"; from: "LinearPreceding"; to: "PresentedMember" }>
  | Readonly<{ kind: "contained"; from: "MovedOn"; to: "AttemptedMember" }>
  | Readonly<{ kind: "check"; name: "Linear_never_back" }>;

type EntryVerdict =
  | Readonly<{ kind: "accepted"; item: EntryMember }>
  | Readonly<{ kind: "unchanged" }>
  | Readonly<{ kind: "refused"; law: EntryLaw }>;

/**
 * What the entry rule holds of a case: each entry's verdict, the member an accepted one presents,
 * up to the first that is not accepted, and the member the save after the last presents, where
 * every one was accepted.
 */
type EntryExpected = Readonly<{
  entries: readonly EntryVerdict[];
  saved: Option.Option<EntryMember>;
}>;

/**
 * What a sitting's entries so far leave the next one to be judged by: the members they presented,
 * and the one presented last, none before the first.
 */
type EntryState = Readonly<{ presented: readonly EntryMember[]; last: Option.Option<EntryMember> }>;

/**
 * The state of a sitting no entry has entered: nothing presented, nothing last.
 */
const unentered = (): EntryState => ({ last: Option.none(), presented: [] });

/**
 * One entry judged: its verdict, and the state it leaves, the next presented where it is accepted,
 * else the state before it.
 */
type EntryStep = Readonly<{ verdict: EntryVerdict; state: EntryState }>;

/**
 * One entry judged by the entry rule, after the entries that left `state`:
 *
 * - An entry presents the member its entry names. A named one names its item ref; a resumed one names
 *   the member last presented, where a candidate session showed one, else the test's first
 *   (`lastEntries`, `firstEntries`: QTI leaves where a delivery starts and resumes to it, §2.8.2).
 *   An entry naming no member of the sitting's test enters nothing.
 * - In a nonlinear part every named member is presented: "the candidate is free to navigate to any
 *   item in the test at any time" (the overview, from TestPart's `navigation-mode`, Table
 *   5.159.4).
 * - In a linear part "the candidate [is restricted] to attempt each item in turn" (Table 5.159.4):
 *   every member before the one presented was presented, else "Linear in order" refuses it, so the
 *   start presents the first member; and in an individual part a resumption at a member after the
 *   one last presented, which has no attempt, is refused by "In turn" (moving on submits), so it
 *   presents the member the candidate is on. In a simultaneous part moving on submits nothing
 *   ("each item session passes between the interacting and suspended states only", Table 5.159.5),
 *   so a resumption at the next member presents it. In either, a resumption at a member before the
 *   one last presented is refused by "Linear never back" ("Once the candidate moves on they are not
 *   permitted to return").
 *
 * @param test - The sitting's test.
 * @param state - What the entries before it left.
 * @param entry - The entry.
 * @returns Its verdict, and the state it leaves.
 */
const entryStepOf = (test: EntryTest, state: EntryState, entry: Entry): EntryStep => {
  const members: readonly EntryMember[] = entryMembers[test];
  const linear = test !== SHOWN_TEST;
  const wanted =
    entry.kind === "named"
      ? entry.item
      : Option.getOrElse(state.last, () => Option.getOrThrow(Arr.head(members)));
  const found = Arr.findFirst(members, (member) => member === wanted);
  if (Option.isNone(found)) {
    return { state, verdict: { kind: "unchanged" } };
  }

  const item = found.value;

  if (linear && members.slice(0, members.indexOf(item)).some((m) => !state.presented.includes(m))) {
    return {
      state,
      verdict: {
        kind: "refused",
        law: { from: "LinearPreceding", kind: "contained", to: "PresentedMember" },
      },
    };
  }

  if (
    linear &&
    Option.exists(state.last, (last) => members.indexOf(item) < members.indexOf(last))
  ) {
    return {
      state,
      verdict: { kind: "refused", law: { kind: "check", name: "Linear_never_back" } },
    };
  }

  if (test === LINEAR_TEST && Option.exists(state.last, (last) => item !== last)) {
    return {
      state,
      verdict: {
        kind: "refused",
        law: { from: "MovedOn", kind: "contained", to: "AttemptedMember" },
      },
    };
  }

  return {
    state: { last: Option.some(item), presented: Arr.append(state.presented, item) },
    verdict: { item, kind: "accepted" },
  };
};

/**
 * The entry rule over a case, a fold of {@link entryStepOf} over its entries, up to the first it
 * does not accept; then a save of the member the last entry presented is accepted ("Shown before
 * saved"), where every one was accepted.
 *
 * @param c - The case.
 */
const entryExpectedOf = (c: EntryCase): EntryExpected => {
  const walk = (state: EntryState, at: number, verdicts: readonly EntryVerdict[]): EntryExpected =>
    Option.match(Arr.get(c.entries, at), {
      onNone: (): EntryExpected => ({ entries: verdicts, saved: state.last }),
      onSome: (entry): EntryExpected => {
        const step = entryStepOf(c.test, state, entry);
        const entries = Arr.append(verdicts, step.verdict);

        return step.verdict.kind === "accepted"
          ? walk(step.state, at + 1, entries)
          : { entries, saved: Option.none() };
      },
    });

  return walk(unentered(), 0, []);
};

/**
 * An entry of a sitting of a test whose members are `members`: at one of them, at
 * {@link NOBODY}, or where its candidate left it, shrinking toward the test's first member.
 *
 * @param members - The test's members, in its order.
 */
const entryOf =
  (members: readonly EntryMember[]): Gen<Entry> =>
  (source) => {
    const at = source.draw(int(0, members.length + 1));

    return at > members.length
      ? resumedEntry
      : enteredAt(Option.getOrElse(Arr.get(members, at), () => NOBODY));
  };

/**
 * The entries of a case of `test` after `made`, which left `state`: one drawn, then, where the rule
 * accepts it and the case has made fewer than {@link mostEntries}, more or none. A case ends at its
 * first entry the rule does not accept, since the hold runs a case's entries only until then and a
 * later one would run nothing; every entry drawn is held to the database's own verdict, so one the
 * rule accepts or refuses wrongly fails where it stands.
 *
 * @param test - The sitting's test.
 * @param state - What the entries made left.
 * @param made - The entries made so far.
 */
const entriesFrom =
  (test: EntryTest, state: EntryState, made: readonly Entry[]): Gen<readonly Entry[]> =>
  (source) => {
    const entry = source.draw(entryOf(entryMembers[test]));
    const step = entryStepOf(test, state, entry);
    const entries = Arr.append(made, entry);

    return step.verdict.kind === "accepted" && entries.length < mostEntries && source.draw(boolean)
      ? source.draw(entriesFrom(test, step.state, entries))
      : entries;
  };

/**
 * An entry test by its part's modes, each pair of TestPart's `navigation-mode` and
 * `submission-mode` the suite publishes an entry test under (Tables 5.159.4 and 5.159.5): a
 * nonlinear part, the shown test's, simultaneous; or a linear part, individual or simultaneous.
 */
const entryTest: Gen<EntryTest> = (source) => {
  if (!source.draw(boolean)) {
    return SHOWN_TEST;
  }

  return source.draw(boolean) ? LINEAR_TOGETHER_TEST : LINEAR_TEST;
};

/**
 * An entry's words in a case's name.
 *
 * @param entry - The entry.
 */
const entryName = (entry: Entry) =>
  entry.kind === "named" ? `at ${entry.item}` : "where its candidate left it";

/**
 * The entry family: a sitting of each entry test, entered by every walk of up to
 * {@link mostEntries} entries, each at one of its members, at {@link NOBODY} or where its candidate
 * left it, that ends at its first entry the rule does not accept: 52 walks of the shown test, 28
 * of the linear individual one and 36 of the linear simultaneous one, 116 cases.
 */
const entrySpace: Gen<EntryCase> = (source) => {
  const test = source.draw(entryTest);
  const entries = source.draw(entriesFrom(test, unentered(), []));

  return { entries, name: `${test}: ${entries.map(entryName).join(", then ")}`, test };
};

/**
 * The situations the entry space must reach.
 */
const entrySituations = [
  "a nonlinear resumption presents the member it names, and a save of it is accepted",
  "a nonlinear start presents the member it names",
  "a start where its candidate left it presents the first member",
  "a resumption where its candidate left it presents the member last presented",
  "an entry naming no member of its test enters nothing",
  "a linear start at a member after the first is refused",
  "a linear resumption at a member after the one it is on is refused",
  "a linear resumption at a member before the one it is on is refused",
  "a linear resumption at the member it is on presents it",
  "a linear simultaneous resumption at its next member presents it, moving on submitting nothing",
] as const;

type EntrySituation = (typeof entrySituations)[number];

/**
 * The situations one entry of a case reaches, read from its verdict, its place and the member the
 * entry before it presented.
 *
 * @param c - The case.
 * @param expected - The rule's verdicts.
 * @param at - The entry's place.
 * @param verdict - Its verdict.
 */
const entrySituationsAt = (
  c: EntryCase,
  expected: EntryExpected,
  at: number,
  verdict: EntryVerdict,
): readonly EntrySituation[] => {
  if (verdict.kind === "unchanged") {
    return ["an entry naming no member of its test enters nothing"];
  }

  if (verdict.kind === "refused") {
    if (verdict.law.kind === "check") {
      return ["a linear resumption at a member before the one it is on is refused"];
    }

    return [
      verdict.law.from === "LinearPreceding"
        ? "a linear start at a member after the first is refused"
        : "a linear resumption at a member after the one it is on is refused",
    ];
  }

  const entry = Option.getOrThrow(Arr.get(c.entries, at));
  if (entry.kind === "resumed") {
    return [
      at === 0
        ? "a start where its candidate left it presents the first member"
        : "a resumption where its candidate left it presents the member last presented",
    ];
  }

  const before = Arr.get(expected.entries, at - 1);
  if (Option.isNone(before)) {
    return c.test === SHOWN_TEST ? ["a nonlinear start presents the member it names"] : [];
  }

  if (c.test === SHOWN_TEST) {
    return at === expected.entries.length - 1 && Option.isSome(expected.saved)
      ? ["a nonlinear resumption presents the member it names, and a save of it is accepted"]
      : [];
  }

  return [
    before.value.kind === "accepted" && before.value.item !== verdict.item
      ? "a linear simultaneous resumption at its next member presents it, moving on submitting nothing"
      : "a linear resumption at the member it is on presents it",
  ];
};

/**
 * The situations a case reaches: each of its entries'.
 *
 * @param c - The case.
 * @param expected - The rule's verdicts.
 */
const entrySituationsOf = (c: EntryCase, expected: EntryExpected): readonly EntrySituation[] =>
  Arr.dedupe(
    expected.entries.flatMap((verdict, at) => entrySituationsAt(c, expected, at, verdict)),
  );

/**
 * One entry case: a fresh child's sitting of the case's test, taken by the test runtime's own take
 * (`takeSitting`); each entry, the first a start (`startTest` at the member it names,
 * `startFirstTest` at the sitting's first) and each after it a resumption (`resumeTest` at the
 * member it names, `resumeLastTest` where its candidate left the sitting), its outcome held to the
 * table, a refusal to name its law, and an accepted one's candidate session to present the member
 * the table says (`presentationsOf`); the sitting suspended (`suspendTest`) before each entry but
 * the first; then, where every entry was accepted, a save (`saveTestItem`) of the member the last
 * one presented, held to be accepted.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdEntry = (c: EntryCase, child: string, note: (situation: EntrySituation) => void) =>
  Effect.gen(function* hold() {
    const expected = entryExpectedOf(c);
    for (const situation of entrySituationsOf(c, expected)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: c.test, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    for (const [i, want] of expected.entries.entries()) {
      const entry = Option.getOrThrow(Arr.get(c.entries, i));
      const what = `${c.name}: entry ${String(i + 1)}, ${entry.kind === "named" ? `at ${entry.item}` : "where its candidate left it"}`;
      if (i > 0) {
        const suspended = yield* db.workload.suspendTest.once({ facts: {}, params: sitting });
        assert.strictEqual(suspended._tag, "accepted", `${what}: the suspension before it`);
      }

      const named = entry.kind === "named" ? Option.some(entry.item) : Option.none();
      const entered = yield* Effect.result(
        i === 0
          ? Option.match(named, {
              onNone: () => db.workload.startFirstTest.once({ facts: {}, params: sitting }),
              onSome: (item) =>
                db.workload.startTest.once({ facts: {}, params: { ...sitting, item } }),
            })
          : Option.match(named, {
              onNone: () => db.workload.resumeLastTest.once({ facts: {}, params: sitting }),
              onSome: (item) =>
                db.workload.resumeTest.once({ facts: {}, params: { ...sitting, item } }),
            }),
      );
      if (want.kind === "refused") {
        assert.isTrue(
          Result.isFailure(entered) &&
            entered.failure._tag === "refused" &&
            refusedLawsOf(entered.failure.refused).some(({ law }) =>
              want.law.kind === "check"
                ? law.kind === "check" && law.name === want.law.name
                : law.kind === "contained" &&
                  law.from.relation === want.law.from &&
                  law.to.relation === want.law.to,
            ),
          `${what}: refused by ${Formatter.format(want.law)}, got ${Formatter.format(entered)}`,
        );
      } else {
        assert.strictEqual(Result.getOrThrow(entered)._tag, want.kind, what);
      }

      if (want.kind === "accepted") {
        const presentations = Arr.fromIterable(
          yield* db.workload.presentationsOf.once({ facts: {}, params: { child } }),
        );
        assert.deepStrictEqual<unknown>(
          presentations
            .filter((row) => row.stage === sitting.stage && row.k === BigInt(i))
            .map((row) => row.path),
          [entryDocuments[want.item]],
          `${what}: its candidate session presents ${want.item}`,
        );
      }
    }

    if (Option.isNone(expected.saved)) {
      return;
    }

    const item = expected.saved.value;
    const values = yield* cellRowsOf(stringResponse(shownText));
    const saved = yield* db.workload.saveTestItem.once({
      facts: {},
      params: {
        ...sitting,
        given: toBrowserReading(0n),
        item,
        ...values,
        ...(yield* saveAnchorOf(
          db.workload.answerInputs.once({
            facts: {},
            params: { child: sitting.child, item, stage: sitting.stage },
          }),
        )),
      },
    });
    assert.strictEqual(
      saved._tag,
      "accepted",
      `${c.name}: a save of ${item}, the member entered at`,
    );
  });

/**
 * A supersede case: a timed sitting's member saved in time, then saved again the case's offset past
 * its deadline, by the database's stamp, negative for a later save before the deadline.
 */
type SupersedeCase = Readonly<{ name: string; pastMicros: bigint }>;

/**
 * The applied limit of a supersede case's part, the timed test's `max-time`, the candidate on
 * screen from the entry: the first save lands a second into it, and the later one at the case's
 * offset past it, each at the instant the case states on the moved clock.
 */
const supersedeBudgetMicros = budgetOf(allowanceAt(maxTimeSeconds, Option.none()));

/**
 * How many odd seconds past the deadline the supersede box's sweep holds: the in-flight grace's
 * whole seconds, so its last is one short of twice the grace.
 */
const sweepSeconds = Number(inFlightGraceMicros / oneSecond);

/**
 * The supersede box: the later save at every offset of three bounded runs, the microseconds the
 * rule's verdict turns at and the span between: the deadline's edge (a microsecond before it, at
 * it, a microsecond past it), the in-flight grace's edge (its last microsecond but one, its last,
 * and the first past it), and a sweep of every odd second from one past the deadline to one short
 * of twice the grace past it, so every offset from the deadline to twice the grace lies within a
 * second of a case: 16 cases. The first save lands a second into the ten-second limit, so every
 * later save comes after it.
 */
const supersedeSpace: Gen<SupersedeCase> = map(
  oneOf([
    map(int(-1, 1), BigInt),
    map(int(-1, 1), (micros) => inFlightGraceMicros + BigInt(micros)),
    map(int(0, sweepSeconds - 1), (step) => BigInt(2 * step + 1) * oneSecond),
  ]),
  (pastMicros): SupersedeCase => ({
    name: `the later save ${String(pastMicros)} µs past the deadline`,
    pastMicros,
  }),
);

/**
 * The two saves' texts: the in-time one, and the later one that would supersede it.
 */
const supersedeTexts = { first: "12", later: "125" } as const;

/**
 * The supersede table: the database is the clock. A save that arrives by its session's deadline and
 * the in-flight grace past it ({@link inFlightGraceMicros}) is admitted, the latest winning; one
 * that arrives after it is refused by "Response in time"; and the end submits the latest save
 * admitted (the close, `#ledger/sitting-queries.ts` closeReadsOf, graded in the end's write). The
 * browser's reading `given`, every save's its session's beginning here, decides nothing.
 *
 * @param c - The case.
 */
const supersedeExpectedOf = (c: SupersedeCase) =>
  c.pastMicros <= inFlightGraceMicros
    ? ({ later: "accepted", submitted: supersedeTexts.later } as const)
    : ({ later: "refused", submitted: supersedeTexts.first } as const);

/**
 * The situations the supersede space must reach: each verdict, and each at the instant the rule
 * turns.
 */
const supersedeSituations = [
  "a later save within the grace supersedes the in-time one",
  "a later save past the grace is refused, and the in-time one is submitted",
  "a later save before the deadline supersedes the in-time one",
  "a later save at the grace's last microsecond supersedes the in-time one",
  "a later save a microsecond past the grace is refused",
] as const;

type SupersedeSituation = (typeof supersedeSituations)[number];

/**
 * One supersede case: a fresh child's sitting of the timed test, taken by the test runtime's own
 * take with the part's applied limit (`takeTimed`), entered at {@link MEMBER}, the candidate on
 * screen from the entry (a beacon every presence grace up to the later save); its save of
 * the first text a second into the session; then, at the case's offset past the deadline, its save
 * of the later text, held to the table; then, a second later, the end, graded, and the
 * member's one attempt held to submit the text the table says. Every instant is the moved clock's:
 * the take at {@link clockStart}, the entry a second after it.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdSupersede = (
  c: SupersedeCase,
  child: string,
  note: (situation: SupersedeSituation) => void,
) =>
  Effect.gen(function* hold() {
    const want = supersedeExpectedOf(c);
    note(
      want.later === "accepted"
        ? "a later save within the grace supersedes the in-time one"
        : "a later save past the grace is refused, and the in-time one is submitted",
    );
    if (c.pastMicros < 0n) {
      note("a later save before the deadline supersedes the in-time one");
    }

    if (c.pastMicros === inFlightGraceMicros) {
      note("a later save at the grace's last microsecond supersedes the in-time one");
    }

    if (c.pastMicros === inFlightGraceMicros + 1n) {
      note("a later save a microsecond past the grace is refused");
    }

    const { at, db } = yield* clockedDb;
    const programs = storedProgramsOf(db);
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* takeTimedOf(TIMED_TEST, sitting, {
      part: allowanceAt(maxTimeSeconds, Option.none()),
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    const began = clockStart + oneSecond;
    const entered = yield* at(
      began,
      db.workload.startTest.once({ facts: {}, params: { ...sitting, item: MEMBER } }),
    );
    assert.deepStrictEqual<unknown>(
      { at: entryInstantsOf(entered.reads), kind: entered._tag },
      { at: [began], kind: "accepted" },
      `${c.name}: the timed entry, at the instant the case states`,
    );

    const saveOf = (text: string) =>
      Effect.gen(function* saveText() {
        const values = yield* cellRowsOf(stringResponse(text));
        const anchorRows = yield* saveAnchorOf(
          db.workload.answerInputs.once({
            facts: {},
            params: { child: sitting.child, item: MEMBER, stage: sitting.stage },
          }),
        );

        return yield* Effect.result(
          db.workload.saveTestItem.once({
            facts: {},
            params: {
              ...sitting,
              given: toBrowserReading(began),
              item: MEMBER,
              ...values,
              ...anchorRows,
            },
          }),
        );
      });
    const first = yield* at(began + oneSecond, saveOf(supersedeTexts.first));
    assert.isTrue(
      Result.isSuccess(first) && first.success._tag === "accepted",
      `${c.name}: the in-time save, got ${Formatter.format(first)}`,
    );

    const arrives = began + supersedeBudgetMicros + c.pastMicros;
    yield* beaconsBetween(sitting, began + oneSecond + presenceGraceMicros, arrives);
    const later = yield* at(arrives, saveOf(supersedeTexts.later));
    if (want.later === "accepted") {
      assert.isTrue(
        Result.isSuccess(later) && later.success._tag === "accepted",
        `${c.name}: the later save admitted, got ${Formatter.format(later)}`,
      );
    } else {
      assert.isTrue(
        Result.isFailure(later) &&
          later.failure._tag === "refused" &&
          refusedBy(later.failure.refused, ["Response in time"]),
        `${c.name}: the later save refused by "Response in time", got ${Formatter.format(later)}`,
      );
    }

    const ended = yield* at(
      arrives + oneSecond,
      movedEndPart(db, programs, { ...sitting, by: "candidate", part: "part" }),
    );
    assert.strictEqual(ended._tag, "accepted", `${c.name}: the end, graded`);

    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    ).filter((row) => row.package === PACKAGE && row.path === SHORT);
    const submittedSaves = Arr.fromIterable(
      yield* db.workload.submittedSavesOf.once({ facts: {}, params: { child } }),
    );
    const strings = stringsOf(
      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
    );
    assert.deepStrictEqual<unknown>(
      attempts.map((row) =>
        strings
          .filter(
            (value) =>
              value.path === SHORT &&
              value.stage === row.stage &&
              value.at === submittedAtOf(submittedSaves, row) &&
              value.variable === "RESPONSE",
          )
          .map((value) => value.value),
      ),
      [[want.submitted]],
      `${c.name}: the end submits the latest save admitted`,
    );
  });

/**
 * An item session's control and state, as the showing rule states them for one session at one
 * checkpoint: the control it is delivered under, its attempts, whether it is closed, whether it is
 * a member of a simultaneous part of a sitting still being taken, and the attempts its max-attempts
 * leaves it, none under
 * 0 and for an adaptive item.
 */
type SessionWant = Readonly<{
  control: SessionControl;
  attempts: bigint;
  closed: boolean;
  during: boolean;
  left: Option.Option<bigint>;
}>;

/**
 * Every item session of a case's child at one checkpoint, by its item's path, as the rule states
 * it.
 */
type Checkpoint = readonly (readonly [string, SessionWant])[];

/**
 * A test the showing family takes: the test of inherited item-session controls
 * ({@link SHOWING_TEST}), whose part, sections and item refs each write some settings, or the
 * untimed test, which writes none, as metis's converted tests do.
 */
type ShowingTest = typeof SHOWING_TEST | typeof UNTIMED_TEST;

/**
 * A member of a showing test, by its item ref.
 */
type ShowingRef = typeof MEMBER | typeof SAVED | typeof MEMBER_REF | typeof DRAFT_REF;

/**
 * The settings a scope's `qti-item-session-control` writes, each it states and none it leaves to
 * the scopes around it.
 */
type ScopeControl = Readonly<Partial<SessionControl>>;

/**
 * A scope of a test that may hold an item-session control (information model §7.19: a test part,
 * a section or an item ref), with the settings its control writes.
 */
type Scope = Readonly<{ kind: "part" | "section" | "ref"; writes: ScopeControl }>;

/**
 * A test's scopes as its document nests them: its part or a section, holding its sections and item
 * refs in document order; or an item ref, with its item's document, its item session's path.
 */
type ScopeNode =
  | Readonly<{ kind: "part" | "section"; writes: ScopeControl; holds: readonly ScopeNode[] }>
  | Readonly<{ kind: "ref"; ref: ShowingRef; path: string; writes: ScopeControl }>;

/**
 * Each showing test's scopes as its document writes them: the showing test's part writing
 * max-attempts 1 and show-solution true, its outer section show-feedback true, around
 * {@link MEMBER}, which writes show-feedback and show-solution false, {@link SAVED}, which writes
 * none, and the inner section, writing show-feedback and allow-review false, around
 * {@link MEMBER_REF}, which writes
 * none, and {@link DRAFT_REF}, which writes max-attempts 0 ({@link showingTestXml}); the untimed
 * test's part, section and two item refs writing none ({@link testXml}).
 */
const showingScopes = {
  [SHOWING_TEST]: {
    holds: [
      {
        holds: [
          {
            kind: "ref",
            path: SHORT,
            ref: MEMBER,
            writes: { showFeedback: false, showSolution: false },
          },
          { kind: "ref", path: OTHER, ref: SAVED, writes: {} },
          {
            holds: [
              { kind: "ref", path: MEMBER_MIN, ref: MEMBER_REF, writes: {} },
              { kind: "ref", path: DRAFT_MIN, ref: DRAFT_REF, writes: { maxAttempts: 0n } },
            ],
            kind: "section",
            writes: { allowReview: false, showFeedback: false },
          },
        ],
        kind: "section",
        writes: { showFeedback: true },
      },
    ],
    kind: "part",
    writes: { maxAttempts: 1n, showSolution: true },
  },
  [UNTIMED_TEST]: {
    holds: [
      {
        holds: [
          { kind: "ref", path: SHORT, ref: MEMBER, writes: {} },
          { kind: "ref", path: OTHER, ref: SAVED, writes: {} },
        ],
        kind: "section",
        writes: {},
      },
    ],
    kind: "part",
    writes: {},
  },
} as const satisfies Record<ShowingTest, ScopeNode>;

/**
 * A member of a showing test: its item ref, its item session's path, and the scopes that hold it,
 * outermost first, ending at its own item ref.
 */
type ShowingMember = Readonly<{ ref: ShowingRef; path: string; scopes: readonly Scope[] }>;

/**
 * The members a test's scope holds, in document order, each with the scopes around it.
 *
 * @param node - The scope.
 * @param around - The scopes around it, outermost first.
 */
const showingMembersOf = (node: ScopeNode, around: readonly Scope[]): readonly ShowingMember[] =>
  node.kind === "ref"
    ? [
        {
          path: node.path,
          ref: node.ref,
          scopes: [...around, { kind: "ref", writes: node.writes }],
        },
      ]
    : node.holds.flatMap((held) =>
        showingMembersOf(held, [...around, { kind: node.kind, writes: node.writes }]),
      );

/**
 * A showing test's members, in document order.
 *
 * @param test - The test.
 */
const membersOfShowing = (test: ShowingTest) => showingMembersOf(showingScopes[test], []);

/**
 * The member a showing sitting is entered at, its test's first.
 *
 * @param test - The test.
 */
const showingEntryOf = (test: ShowingTest) =>
  Option.getOrThrow(Arr.head(membersOfShowing(test))).ref;

/**
 * QTI's item-session control where no scope writes a setting (information model Tables 7.19.1 to
 * 7.19.4): max-attempts 1 ("If it is unspecified it is treated as 1 for non-adaptive items"),
 * show-feedback false, show-solution false, allow-review true.
 */
const qtiDefaults = {
  allowReview: true,
  maxAttempts: 1n,
  showFeedback: false,
  showSolution: false,
} as const satisfies SessionControl;

/**
 * The settings an item-session control states, each read from the nearest scope that writes it.
 */
const controlSettings = [
  "allowReview",
  "maxAttempts",
  "showFeedback",
  "showSolution",
] as const satisfies readonly (keyof SessionControl)[];

/**
 * The control a member is delivered under (information model §7.19): each setting the nearest
 * scope's that writes it, its own item ref's, then each section's from the innermost out, then its
 * part's, else QTI's default.
 *
 * @param scopes - The scopes around the member, outermost first.
 */
const inheritedControlOf = (scopes: readonly Scope[]): SessionControl => ({
  allowReview: Option.getOrElse(
    Arr.findLast(scopes, (scope) => Option.fromUndefinedOr(scope.writes.allowReview)),
    () => qtiDefaults.allowReview,
  ),
  maxAttempts: Option.getOrElse(
    Arr.findLast(scopes, (scope) => Option.fromUndefinedOr(scope.writes.maxAttempts)),
    () => qtiDefaults.maxAttempts,
  ),
  showFeedback: Option.getOrElse(
    Arr.findLast(scopes, (scope) => Option.fromUndefinedOr(scope.writes.showFeedback)),
    () => qtiDefaults.showFeedback,
  ),
  showSolution: Option.getOrElse(
    Arr.findLast(scopes, (scope) => Option.fromUndefinedOr(scope.writes.showSolution)),
    () => qtiDefaults.showSolution,
  ),
});

/**
 * A showing case: a sitting of a showing test, taken and entered at its first member, then each
 * member of `answered` presented and answered, in document order, and ended where `ended`.
 */
type ShowingCase = Readonly<{
  name: string;
  test: ShowingTest;
  answered: readonly ShowingRef[];
  ended: boolean;
}>;

/**
 * An item session's want by the rule (information model Table 7.19.1): closed where its sitting
 * ended, the end of its test part ending its every attempt (§2.2.4: "in response to some expected
 * event, such as the end of a test"); else, for an adaptive item, where it completed ("For adaptive
 * items, the value of max-attempts is ignored as the number of attempts is limited by the value of
 * the completionStatus built-in outcome variable"); else where its attempts reach a max-attempts
 * above 0 ("A value of 0 indicates no limit"). Its attempts left are what a non-adaptive item's
 * max-attempts above 0 leaves, none otherwise.
 *
 * @param session - The session's control, its attempts, whether its item is adaptive and
 *   completed, whether its sitting ended, and whether it is a member of a simultaneous part.
 */
const sessionWantOf = (
  session: Readonly<{
    control: SessionControl;
    attempts: bigint;
    adaptive: boolean;
    completed: boolean;
    ended: boolean;
    simultaneous: boolean;
  }>,
): SessionWant => {
  const limits = !session.adaptive && session.control.maxAttempts > 0n;
  const spent = session.adaptive
    ? session.completed
    : limits && session.attempts >= session.control.maxAttempts;

  return {
    attempts: session.attempts,
    closed: session.ended || spent,
    control: session.control,
    during: session.simultaneous && !session.ended,
    left: limits ? Option.some(session.control.maxAttempts - session.attempts) : Option.none(),
  };
};

/**
 * What a sitting's item sessions are at each checkpoint, by the rule: after the take, after each
 * answer, then after the end where the sitting ends; its members under the controls their scopes
 * give them ({@link inheritedControlOf}), each answered member with its one attempt, and at the end
 * every presented member's attempt ended too, its entry member's among them (§2.2.4; an attempt
 * begins at a member's first presentation), every member never presented with none.
 *
 * @param c - The case.
 */
const showingCheckpointsOf = (c: ShowingCase): readonly Checkpoint[] => {
  const entry = showingEntryOf(c.test);
  const members = membersOfShowing(c.test);
  const at = (answered: readonly ShowingRef[], ended: boolean): Checkpoint =>
    members.map(({ path, ref, scopes }): readonly [string, SessionWant] => [
      path,
      sessionWantOf({
        adaptive: false,
        attempts: answered.includes(ref) || (ended && ref === entry) ? 1n : 0n,
        completed: false,
        control: inheritedControlOf(scopes),
        ended,
        simultaneous: false,
      }),
    ]);

  return [
    ...Array.from({ length: c.answered.length + 1 }, (_, k) => at(c.answered.slice(0, k), false)),
    ...(c.ended ? [at(c.answered, true)] : []),
  ];
};

/**
 * A sitting of the showing family: the showing test or the untimed one, each of its members
 * answered or not, in document order, and ended or not.
 */
const showingSpace: Gen<ShowingCase> = (source) => {
  const test: ShowingTest = source.draw(boolean) ? UNTIMED_TEST : SHOWING_TEST;
  const answered = membersOfShowing(test).flatMap(({ ref }) => (source.draw(boolean) ? [ref] : []));
  const ended = source.draw(boolean);

  return {
    answered,
    ended,
    name: `${test}, ${answered.length === 0 ? "nothing answered" : `${answered.join(", ")} answered`}${ended ? ", then ended" : ""}`,
    test,
  };
};

/**
 * The situations the showing space must reach.
 */
const showingSituations = [
  "a setting from the item ref's own control",
  "a setting from the section that holds it",
  "the inner section's setting over the outer's",
  "a setting from the part",
  "QTI's defaults where no scope writes one",
  "feedback shown while attempts remain",
  "feedback hidden once closed under show-feedback false",
  "feedback shown once closed under show-feedback true",
  "the solution once closed under show-solution true",
  "marks after the last attempt with feedback hidden",
  "max-attempts 0 open after an attempt",
  "no review once closed under allow-review false",
  "the end closes every member",
] as const;

type ShowingSituation = (typeof showingSituations)[number];

/**
 * A situation where it holds, none where it does not.
 *
 * @param holds - Whether it holds.
 * @param situation - The situation.
 */
const whereHolds = (holds: boolean, situation: ShowingSituation): readonly ShowingSituation[] =>
  holds ? [situation] : [];

/**
 * Where each setting of a member's control comes from: its own item ref, the section that holds it
 * (an inner one over an outer one that writes it too), its part, or QTI's default.
 *
 * @param scopes - The scopes around the member, outermost first.
 */
const settingSourcesOf = (scopes: readonly Scope[]): readonly ShowingSituation[] =>
  controlSettings.flatMap((setting): readonly ShowingSituation[] =>
    Option.match(
      Arr.findLastIndex(scopes, (scope) => Object.hasOwn(scope.writes, setting)),
      {
        onNone: (): readonly ShowingSituation[] => ["QTI's defaults where no scope writes one"],
        onSome: (at): readonly ShowingSituation[] => {
          const { kind } = Option.getOrThrow(Arr.get(scopes, at));
          if (kind === "ref") {
            return ["a setting from the item ref's own control"];
          }

          if (kind === "part") {
            return ["a setting from the part"];
          }

          return [
            "a setting from the section that holds it",
            ...whereHolds(
              scopes
                .slice(0, at)
                .some((outer) => outer.kind === "section" && Object.hasOwn(outer.writes, setting)),
              "the inner section's setting over the outer's",
            ),
          ];
        },
      },
    ),
  );

/**
 * The situations a case reaches, read from the case and the rule's checkpoints.
 *
 * @param c - The case.
 * @param checkpoints - What the rule states of its item sessions at each checkpoint.
 */
const showingSituationsOf = (
  c: ShowingCase,
  checkpoints: readonly Checkpoint[],
): readonly ShowingSituation[] => {
  const endAt = c.ended ? checkpoints.length - 1 : checkpoints.length;
  const ofCase: readonly ShowingSituation[] = [
    ...membersOfShowing(c.test).flatMap(({ scopes }) => settingSourcesOf(scopes)),
    ...whereHolds(c.ended, "the end closes every member"),
  ];
  const ofSessions = checkpoints.flatMap((sessions, k) =>
    sessions.flatMap(([, want]): readonly ShowingSituation[] => [
      ...whereHolds(!want.closed && want.attempts > 0n, "feedback shown while attempts remain"),
      ...whereHolds(
        want.closed && !want.control.showFeedback,
        "feedback hidden once closed under show-feedback false",
      ),
      ...whereHolds(
        want.closed && !want.during && want.control.showFeedback,
        "feedback shown once closed under show-feedback true",
      ),
      ...whereHolds(
        want.closed && !want.during && want.control.showSolution,
        "the solution once closed under show-solution true",
      ),
      ...whereHolds(
        want.closed &&
          !want.during &&
          k < endAt &&
          want.attempts > 0n &&
          !want.control.showFeedback,
        "marks after the last attempt with feedback hidden",
      ),

      ...whereHolds(
        want.control.maxAttempts === 0n && want.attempts > 0n && !want.closed,
        "max-attempts 0 open after an attempt",
      ),
      ...whereHolds(
        want.closed && !want.control.allowReview,
        "no review once closed under allow-review false",
      ),
    ]),
  );

  return Arr.dedupe([...ofCase, ...ofSessions]);
};

/**
 * What a review of a session shows by the rule (§1 of BL-FINISH's Showing note): feedback while it
 * is open, else where its show-feedback is true; marks where feedback shows or it closed; the
 * solution once closed, where its show-solution is true; but no feedback, marks, verdict or
 * solution of a member of a simultaneous part of a sitting still being taken, until its last part
 * ends ("feedback cannot be seen during the test", QTI 3.0.1 information model Table
 * 5.159.5). The showing family's tests are individual, whose members it never withholds. And no
 * review at all once it closed under allow-review false: "the candidate can not review the
 * qti-item-body or their responses once they have submitted their last attempt" (Table 7.19.3).
 *
 * @param want - The session's want.
 * @returns What its review shows, none where it serves none.
 */
const showsOfWant = ({ closed, control, during }: SessionWant): Option.Option<ReviewShows> => {
  if (closed && !control.allowReview) {
    return Option.none();
  }

  const feedback = !during && (!closed || control.showFeedback);

  return Option.some({
    feedback,
    marks: !during && (feedback || closed),
    solution: !during && closed && control.showSolution,
  });
};

/**
 * Each item session's pairs in the order of its item's path.
 *
 * @param pairs - Each pair, by its item's path.
 * @returns The pairs, by path.
 */
const byPath = <A>(pairs: readonly (readonly [string, A])[]) =>
  Arr.sort(
    pairs,
    Order.mapInput(Order.String, ([path]: readonly [string, A]) => path),
  );

/**
 * One showing case: a fresh child's sitting, taken by the test runtime's own take, entered at its
 * first member, then each answered member presented (the first already is) and answered, graded in
 * its write, then, where the case ends it, ended, graded in its write (the graded calls' `endPart`,
 * as the runtime submits); after the take, after each attempt or answer and after the end, every
 * item session of the child is read as every application reads it (`sessionsOf`, the ledger's
 * `sessionControlOf`), and its control, its attempts, whether it is closed, its attempts left and
 * what its review shows (`sessionFactsOf`, `reviewShowsOf`) are held to the rule ({@link
 * showingCheckpointsOf}, {@link showsOfWant}).
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdShowing = (c: ShowingCase, child: string, note: (situation: ShowingSituation) => void) =>
  Effect.gen(function* hold() {
    const checkpoints = showingCheckpointsOf(c);
    for (const situation of showingSituationsOf(c, checkpoints)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const calls = yield* gradedCalls;
    const sitting = { child, stage: toSittingKey(1n) };
    const checkpoint = (k: number) =>
      Effect.gen(function* read() {
        const rows = Arr.fromIterable(
          yield* db.workload.sessionsOf.once({ facts: {}, params: { child } }),
        );
        const got = yield* Effect.all(
          rows.map((row) =>
            sessionFactsOf(row.control).pipe(Effect.map((facts) => [row.path, facts] as const)),
          ),
        );
        const want = checkpoints[k] ?? [];
        assert.deepStrictEqual<unknown>(
          got.map(([path, facts]) => [
            path,
            {
              attempts: facts.session.attempts,
              closed: facts.session.closed,
              control: facts.control,
              during: facts.session.during,
              left: facts.session.left,
              shows: reviewShowsOf(facts),
            },
          ]),
          byPath(want).map(([path, session]) => [
            path,
            { ...session, shows: showsOfWant(session) },
          ]),
          `${c.name}, at checkpoint ${String(k)}: every item session's control, state and review`,
        );
      });

    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: c.test, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);
    yield* checkpoint(0);

    const first = showingEntryOf(c.test);
    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: first },
    });
    assert.strictEqual(entered._tag, "accepted", `${c.name}: the entry at ${first}`);

    const began = Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at;
    for (const [at, item] of c.answered.entries()) {
      if (item !== first) {
        const presented = yield* calls.present({ ...sitting, item });
        assert.strictEqual(presented._tag, "accepted", `${c.name}: the presentation of ${item}`);
      }

      const answered = yield* calls.answer(
        { ...sitting, given: toBrowserReading(began), item, next: [] },
        { kind: "posted", values: stringResponse(controlTexts.long) },
      );
      assert.strictEqual(answered._tag, "accepted", `${c.name}: the answer of ${item}`);
      yield* checkpoint(at + 1);
    }

    if (!c.ended) {
      return;
    }

    const ended = yield* calls.endPart({ ...sitting, by: "candidate", part: "part" });
    assert.strictEqual(ended._tag, "accepted", `${c.name}: the end, graded`);
    yield* checkpoint(c.answered.length + 1);
  });

/**
 * A case's Db over the moved clock, as {@link clockedDb} opens it.
 */
type ClockedDb = Effect.Success<typeof clockedDb>;

/**
 * A fresh child's sitting of the untimed test, taken by the test runtime's own take
 * (`takeSitting`) at {@link clockStart} and entered a second after it, `began`: its member
 * {@link MEMBER} on screen from the instant its first candidate session began, the entry's, which
 * the case states and reads back; with the case's Db over the moved clock and the `at` that states
 * its next instant.
 *
 * @param name - The case's name, for its assertions.
 * @param child - The run's fresh child.
 */
const enteredSitting = (name: string, child: string) =>
  Effect.gen(function* enter() {
    const { at, db, presence } = yield* clockedDb;
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: UNTIMED_TEST, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${name}: the sitting, as the take writes it`);

    const began = clockStart + oneSecond;
    const entered = yield* at(
      began,
      db.workload.startTest.once({
        facts: {},
        params: { ...sitting, item: MEMBER },
      }),
    );
    assert.deepStrictEqual<unknown>(
      { at: entryInstantsOf(entered.reads), kind: entered._tag },
      { at: [began], kind: "accepted" },
      `${name}: the entry, at the instant the case states`,
    );

    return { at, began, db, presence, sitting } as const;
  });

/**
 * /**
 * A presence window by its ends, half-open in microseconds on the database's clock: `[first, last
 *
 * - 1 µs)`.
 */
type Window = readonly [start: bigint, end: bigint];

/**
 * What a sitting's presence reads say after a case: its windows, by their start; the present time
 * of each question visit with any, keyed by the visit's instant, summed over its UTC days, so two
 * reads are one where they credit each visit alike, whatever order the read returns its rows in
 * (`presentTimesOf` returns them by its key, the day and the time before the visit); and its last
 * beacon.
 */
type PresenceReads = Readonly<{
  credits: ReadonlyMap<bigint, bigint>;
  last: bigint;
  windows: readonly Window[];
}>;

/**
 * A sitting's presence reads, through the suite's readers of `Presence`, `PresentTime` and
 * `LastPresence`, one child's at a time.
 *
 * @param db - The case's Db.
 * @param child - The case's child.
 */
const presenceReadsOf = (db: ClockedDb["db"], child: string) =>
  Effect.gen(function* read() {
    const windows = Arr.fromIterable(
      yield* db.workload.windowsOf.once({ facts: {}, params: { child } }),
    ).map((row): Window => [row.from, row.to]);
    const credits = new Map<bigint, bigint>();
    for (const row of yield* db.workload.presentTimesOf.once({ facts: {}, params: { child } })) {
      credits.set(row.at, (credits.get(row.at) ?? 0n) + BigInt(row.micros.toString()));
    }
    const last = Option.getOrThrow(
      Arr.head(
        Arr.fromIterable(yield* db.workload.lastPresencesOf.once({ facts: {}, params: { child } })),
      ),
    ).at;

    return {
      credits,
      last,
      windows,
    } satisfies PresenceReads;
  });

/**
 * A move of a presence-window case: a beacon, the candidate's pause (a beacon, then a suspension,
 * in one transaction), the application's suspension of a session it finds abandoned, or a
 * resumption at {@link MEMBER}.
 */
type WindowMoveKind = "beacon" | "pause" | "resume" | "suspend";

/**
 * A step of a presence-window case: its move, `gap` microseconds after the step before it, or after
 * the sitting's entry for the first.
 */
type WindowStep = Readonly<{ gap: number; move: WindowMoveKind }>;

/**
 * A presence-window case: its steps on a fresh child's untimed sitting, entered, its first member
 * on screen from the entry.
 */
type WindowCase = Readonly<{ name: string; steps: readonly WindowStep[] }>;

/**
 * A gap between two steps of a presence-window case, in microseconds: up to a tenth of a second
 * two draws in seven, anywhere within the grace two in seven, the grace exactly, a microsecond past
 * it, or far past it, one draw in seven each; never none, so every move has an instant of its own.
 */
const windowGapOf: Gen<number> = weighted([
  [2, int(1, Number(tenth))],
  [2, int(1, Number(presenceGraceMicros) - 1)],
  [1, constant(Number(presenceGraceMicros))],
  [1, constant(Number(presenceGraceMicros) + 1)],
  [1, int(Number(presenceGraceMicros) + 1, 60_000_000)],
]);

/**
 * A move of a sitting with an open candidate session: a beacon two draws in five, shrinking toward
 * it, the candidate's pause two in five, or the application's suspension.
 */
const openMoveOf: Gen<WindowMoveKind> = weighted<WindowMoveKind>([
  [2, constant<WindowMoveKind>("beacon")],
  [2, constant<WindowMoveKind>("pause")],
  [1, constant<WindowMoveKind>("suspend")],
]);

/**
 * A move of a suspended sitting: its resumption three draws in four, shrinking toward it, else a
 * beacon, which finds no open candidate session.
 */
const suspendedMoveOf: Gen<WindowMoveKind> = weighted<WindowMoveKind>([
  [3, constant<WindowMoveKind>("resume")],
  [1, constant<WindowMoveKind>("beacon")],
]);

/**
 * Whether a presence-window case's sitting has an open candidate session after these steps: its
 * entry opened one, a pause or a suspension closes it, a resumption opens it again, and a beacon
 * changes nothing.
 *
 * @param steps - The steps so far.
 */
const openAfter = (steps: readonly WindowStep[]) =>
  Option.match(
    Arr.findLast(steps, ({ move }) => move !== "beacon"),
    { onNone: () => true, onSome: ({ move }) => move === "resume" },
  );

/**
 * Every presence-window case: a beacon first, so the sitting has a window to read, then up to five
 * steps, each a move its standing allows, every gap drawn.
 */
const windowSpace: Gen<WindowCase> = (source) => {
  const steps: WindowStep[] = [{ gap: source.draw(windowGapOf), move: "beacon" }];
  const more = source.draw(int(0, 5));
  for (let step = 0; step < more; step += 1) {
    steps.push({
      gap: source.draw(windowGapOf),
      move: source.draw(openAfter(steps) ? openMoveOf : suspendedMoveOf),
    });
  }

  return {
    name: `presence: ${steps.map(({ gap, move }) => `${move} ${String(gap)} µs on`).join(", ")}`,
    steps,
  };
};

/**
 * A presence-window move, through the test runtime's own program for it, at the instant the case
 * last stated: the kind of its outcome.
 *
 * @param db - The case's runner Db.
 * @param presence - The case's presence Db.
 * @param sitting - The case's sitting.
 * @param move - The move.
 */
const windowMoveOf = (
  db: ClockedDb["db"],
  presence: ClockedDb["presence"],
  sitting: Readonly<{ child: string; stage: SittingKeyValue }>,
  move: WindowMoveKind,
) =>
  Effect.gen(function* windowMove() {
    switch (move) {
      case "beacon": {
        return (yield* presence.workload.beaconTest.once({ facts: {}, params: sitting }))._tag;
      }
      case "pause": {
        return (yield* presence.workload.pauseTest.once({ facts: {}, params: sitting }))._tag;
      }
      case "resume": {
        return (yield* db.workload.resumeTest.once({
          facts: {},
          params: { ...sitting, item: MEMBER },
        }))._tag;
      }
      case "suspend": {
        return (yield* db.workload.suspendTest.once({ facts: {}, params: sitting }))._tag;
      }
    }
  });

/**
 * The grace on the database's clock, in microseconds, as the suite reads it.
 */
const grace = presenceGraceMicros;

/**
 * The microseconds of one UTC day.
 */
const dayMicros = 86_400_000_000n;

/**
 * A sign of presence as the reference reads it: its reading on the moved clock, and the candidate
 * session it was made in, by its place.
 */
type Sign = Readonly<{ at: bigint; session: number }>;

/**
 * The windows a sitting's signs of presence leave (a beacon's, a pause's, an entry's, a
 * resumption's, a presentation's and a save's alike), by the presence rule stated apart from the
 * put, for signs in the order they commit: a sign at or before the latest window's last sign adds
 * nothing; one within the grace of it, in the same candidate session, grows it to the sign; any
 * other opens `[sign, sign + 1 µs)`. A window never spans a suspension (QTI 3.0.1 §2.2.2.2: a
 * session's duration excludes "any time the session was in the suspended state").
 *
 * @param signs - The signs, in the order they commit.
 */
const windowsOfSigns = (signs: readonly Sign[]): readonly Window[] => {
  const runs: [bigint, bigint, number][] = [];
  for (const { at, session } of signs) {
    const run = runs.at(-1);
    if (run !== undefined && at <= run[1]) {
      continue;
    }

    if (run?.[2] === session && at - run[1] <= grace) {
      run[1] = at;
    } else {
      runs.push([at, at, session]);
    }
  }

  return runs.map(([first, last]): Window => [first, last + 1n]);
};

/**
 * The sum of microseconds.
 *
 * @param parts - The microseconds to add.
 */
const sumOf = (parts: Iterable<bigint>) => {
  let sum = 0n;
  for (const part of parts) {
    sum += part;
  }

  return sum;
};

/**
 * A save of the member `item` names at `instant` on a case's moved Db, with no value, as the
 * candidate's: its outcome, or its refusal.
 *
 * @param clocked - The case's Dbs over the moved clock.
 * @param sitting - The sitting's key.
 * @param item - The member's item ref.
 * @param instant - The save's instant.
 */
const movedSave = (
  clocked: ClockedDb,
  sitting: Readonly<{ child: string; stage: SittingKeyValue }>,
  item: string,
  instant: bigint,
) =>
  Effect.result(
    clocked.at(
      instant,
      Effect.gen(function* saved() {
        return yield* clocked.db.workload.saveTestItem.once({
          facts: {},
          params: {
            ...sitting,
            given: toBrowserReading(instant),
            item,
            ...(yield* cellRowsOf(new Map())),
            ...(yield* saveAnchorOf(
              clocked.db.workload.answerInputs.once({
                facts: {},
                params: { child: sitting.child, item, stage: sitting.stage },
              }),
            )),
          },
        });
      }),
    ),
  );

/**
 * One step of a part clock case, after the step before it by `gap` microseconds on the moved clock:
 * a beacon of the candidate on screen; a beacon that read the clock before the latest sign
 * committed (`stale`, at the latest sign less `gap`), out of order, which adds nothing; a save of
 * the member on screen; the move out of the first part into the second part's first member
 * (`cross`), which ends the part it leaves; a pause (a beacon, then the suspension, in one
 * transaction) and the resumption `away` microseconds later; the candidate's end of the open part
 * (`end`) with its finish; or the delivery's end of the sitting through its last part, an "expected
 * event" (§2.5), with its finish.
 */
type ClockStep =
  | Readonly<{ gap: number; kind: "beacon" | "cross" | "end" | "endSitting" | "save" | "stale" }>
  | Readonly<{ away: number; gap: number; kind: "pause" }>;

/**
 * A part clock case: a fresh child's sitting of the three-part timed test, allowing late submission
 * on each part ({@link PARTS_THREE_LATE_TEST}), so a step after a run-out stands, or allowing none
 * ({@link PARTS_THREE_TIMED_TEST}), so a save past a run-out and the in-flight grace is refused and
 * a resumption into a part that ran out presents nothing; each part's allowance; and its steps from
 * the entry on.
 */
type ClockCase = Readonly<{
  allowances: readonly Allowance[];
  late: boolean;
  name: string;
  steps: readonly ClockStep[];
}>;

/**
 * A gap between two steps: within the presence grace, at it, a microsecond past it, or well past
 * it, the candidate away, each a quarter of the draws.
 */
const clockGapOf: Gen<number> = oneOf([
  int(1, Number(presenceGraceMicros) - 1),
  constant(Number(presenceGraceMicros)),
  constant(Number(presenceGraceMicros) + 1),
  int(Number(presenceGraceMicros) + 2, 20_000_000),
]);

/**
 * A part's allowance: its `max-time` with an additional testing time ({@link additionalOf})
 * three draws in four, else the candidate's unlimited time, each applied by AfA PNP 3.0's one
 * function ({@link allowanceAt}).
 *
 * @param seconds - The part's `max-time`.
 */
const allowanceOf = (seconds: number): Gen<Allowance> =>
  weighted<Allowance>([
    [3, map(additionalOf, (additional) => allowanceAt(seconds, additional))],
    [1, constant(allowanceAt(seconds, Option.some<TestingTimeAllowance>({ _tag: "unlimited" })))],
  ]);

/**
 * The three-part late test's parts, in order, each with its `max-time` and the member a move
 * into it presents first.
 */
const threeParts = [
  { entry: "part-a", identifier: "first", seconds: firstPartSeconds },
  { entry: "part-c", identifier: "second", seconds: secondPartSeconds },
  { entry: MEMBER, identifier: "third", seconds: thirdPartSeconds },
] as const;

/**
 * Every part clock case: each part's allowance, and up to twenty steps, beacons most often, saves,
 * stale beacons, the move out of the first part and ends of a part sometimes, a pause now and then,
 * and the sitting's end, where it comes, last.
 */
const clockSpace: Gen<ClockCase> = (source) => {
  const allowances = threeParts.map(({ seconds }) => source.draw(allowanceOf(seconds)));
  const late = source.draw(boolean);
  const drawn = source.draw(
    array(
      weighted<ClockStep>([
        [8, map(clockGapOf, (gap): ClockStep => ({ gap, kind: "beacon" }))],
        [2, map(clockGapOf, (gap): ClockStep => ({ gap, kind: "save" }))],
        [1, map(clockGapOf, (gap): ClockStep => ({ gap, kind: "stale" }))],
        [
          1,
          (inner) => ({
            away: inner.draw(clockGapOf),
            gap: inner.draw(clockGapOf),
            kind: "pause",
          }),
        ],
        [1, map(clockGapOf, (gap): ClockStep => ({ gap, kind: "cross" }))],
        [1, map(clockGapOf, (gap): ClockStep => ({ gap, kind: "end" }))],
        [1, map(clockGapOf, (gap): ClockStep => ({ gap, kind: "endSitting" }))],
      ]),
      { max: 20, min: 0 },
    ),
  );
  const ended = drawn.findIndex((step) => step.kind === "endSitting");
  const steps = ended === -1 ? drawn : drawn.slice(0, ended + 1);
  const allowed = (allowance: Allowance) =>
    allowance.kind === "budget" ? String(allowance.micros) : "unlimited";

  return {
    allowances,
    late,
    name: `${late ? "late" : "on time"}, parts ${allowances.map(allowed).join(", ")}: ${steps.map((step) => `${step.kind}+${String(step.gap)}${step.kind === "pause" ? `~${String(step.away)}` : ""}`).join(" ")}`,
    steps,
  };
};

/**
 * A part as the reference reads it: its span on the moved clock, from its start to its end where
 * it ended, and who ended it.
 */
type ReferencePart = Readonly<{
  by: Option.Option<"candidate" | "event">;
  end: Option.Option<bigint>;
  start: Option.Option<bigint>;
}>;

/**
 * What the reference expects of one part's clock: its counted time by the definition, uncapped,
 * the instant its time ran out where it did, and where it stands.
 */
type ReferenceClock = Readonly<{
  counted: bigint;
  endedBy: Option.Option<"candidate" | "event" | "time">;
  ranOut: Option.Option<bigint>;
  state: "entry" | "open" | "ended";
}>;

/**
 * A part's on-screen time by the specification's reading, stated apart from the code: the sitting's
 * presence windows ({@link windowsOfSigns}, the candidate's signs of presence: the entry, the
 * beacons, a pause and a resumption), each credited from its first beacon to its last, cut to the
 * part's span, from its start to its end (part-time-on-screen); and the instant its counted time
 * first reaches its limit, in the window where it does: the window's cut start and what the limit
 * had left after the windows before it.
 *
 * @param windows - The sitting's windows, in order.
 * @param part - The part's span and end.
 * @param allowance - Its allowance, none for an untimed part.
 */
const referenceClockOf = (
  windows: readonly Window[],
  part: ReferencePart,
  allowance: Allowance,
): ReferenceClock => {
  if (Option.isNone(part.start)) {
    return { counted: 0n, endedBy: Option.none(), ranOut: Option.none(), state: "entry" };
  }

  const start = part.start.value;
  let counted = 0n;
  let ranOut = Option.none<bigint>();
  for (const [first, end] of windows) {
    const from = first > start ? first : start;
    const last = end - 1n;
    const to = Option.match(part.end, {
      onNone: () => last,
      onSome: (ended) => (last < ended ? last : ended),
    });
    if (from < to) {
      if (
        Option.isNone(ranOut) &&
        allowance.kind === "budget" &&
        counted + (to - from) >= allowance.micros
      ) {
        ranOut = Option.some(from + (allowance.micros - counted));
      }

      counted += to - from;
    }
  }

  return {
    counted,
    endedBy: Option.map(part.by, (by) =>
      Option.exists(ranOut, (out) => Option.exists(part.end, (ended) => out <= ended))
        ? "time"
        : by,
    ),
    ranOut,
    state: Option.isSome(part.end) ? "ended" : "open",
  };
};

/**
 * The situations the part clock space must reach.
 */
const clockSituations = [
  "a part's time on screen across beacons within the grace",
  "the candidate away past the grace, not counted",
  "a pause and a resumption within the grace, the pause not counted",
  "a save is a sign of presence",
  "a save past a part's run-out refused",
  "a beacon out of order adds nothing",
  "a move into the next part ends the part it leaves",
  "a part's time ran out mid-stretch",
  "a part ended by time",
  "a part ended by the candidate",
  "a part ended by an expected event",
  "a later part's clock from the end of the part before it",
  "the third part's clock",
  "an unlimited part never runs out",
  "a part entered and never on screen",
] as const;

type ClockSituation = (typeof clockSituations)[number];

/**
 * One part clock case: a fresh child's sitting of the three-part timed late test, taken with each
 * part's allowance, entered at its first member; then each step at its instant on the moved clock,
 * until the sitting ends; then the parts' clocks as every application reads them (`partClockOf`)
 * held to the reference ({@link referenceClockOf} over {@link windowsOfSigns}): each part's state,
 * its counted time at most its limit, its run-out and who ended it; and the clock's definition,
 * linear in the windows (`OnScreenTime`, `OnScreenRunOut`), held to the same reference uncapped,
 * so the stored clock, one probe a part, is its definition, up to its limit, over every schedule.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situations the case reaches.
 */
const holdClock = (c: ClockCase, child: string, note: (situation: ClockSituation) => void) =>
  Effect.gen(function* hold() {
    const clocked = yield* clockedDb;
    const { at, db, presence } = clocked;
    const programs = storedProgramsOf(db);
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* takeTimedOf(
      c.late ? PARTS_THREE_LATE_TEST : PARTS_THREE_TIMED_TEST,
      sitting,
      Object.fromEntries(
        threeParts.map(({ identifier }, place) => [
          identifier,
          Option.getOrThrow(Arr.get(c.allowances, place)),
        ]),
      ),
    );
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting with its parts' allowances`);

    const began = clockStart + oneSecond;
    const entered = yield* at(
      began,
      db.workload.startTest.once({ facts: {}, params: { ...sitting, item: "part-a" } }),
    );
    assert.strictEqual(entered._tag, "accepted", `${c.name}: the entry`);

    const signs: Sign[] = [{ at: began, session: 0 }];
    const spans: {
      by: Option.Option<"candidate" | "event">;
      end: Option.Option<bigint>;
      start: Option.Option<bigint>;
    }[] = threeParts.map((_, place) => ({
      by: Option.none(),
      end: Option.none(),
      start: place === 0 ? Option.some(began) : Option.none(),
    }));
    let open = 0;
    let shown = "part-a";
    let presented = true;
    let session = 0;
    let sessionStart = began;
    let now = began;
    const latestSign = () => signs.reduce((most, sign) => (sign.at > most ? sign.at : most), 0n);
    const sign = (reading: bigint) => {
      const partStart = Option.getOrThrow(Option.getOrThrow(Arr.get(spans, open)).start);
      const clamped = [reading, partStart, sessionStart].reduce((most, instant) =>
        instant > most ? instant : most,
      );
      if (clamped > latestSign()) {
        signs.push({ at: clamped, session });

        return true;
      }

      return false;
    };
    const ranOutWith = (extra: readonly Sign[]) =>
      referenceClockOf(
        windowsOfSigns([...signs, ...extra]),
        Option.getOrThrow(Arr.get(spans, open)),
        Option.getOrThrow(Arr.get(c.allowances, open)),
      ).ranOut;
    const endThrough = (through: number, instant: bigint, by: "candidate" | "event") => {
      for (let place = open; place <= through; place += 1) {
        const span = Option.getOrThrow(Arr.get(spans, place));
        span.start = place === open ? span.start : Option.some(instant);
        span.end = Option.some(instant);
        span.by = Option.some(by);
      }

      open = through + 1;
      if (open < threeParts.length) {
        Option.getOrThrow(Arr.get(spans, open)).start = Option.some(instant);
        shown = Option.getOrThrow(Arr.get(threeParts, open)).entry;
      }
    };

    for (const step of c.steps) {
      if (open >= threeParts.length) {
        break;
      }

      now += BigInt(step.gap);
      const name = `${c.name}: the ${step.kind} at ${String(now)}`;
      if (step.kind === "beacon") {
        const sent = yield* at(
          now,
          presence.workload.beaconTest.once({ facts: {}, params: sitting }),
        );
        assert.strictEqual(sent._tag, sign(now) ? "accepted" : "unchanged", name);
      } else if (step.kind === "stale") {
        const reading = latestSign() - BigInt(step.gap);
        const sent = yield* at(
          reading,
          presence.workload.beaconTest.once({ facts: {}, params: sitting }),
        );
        const counted = sign(reading);
        assert.strictEqual(sent._tag, counted ? "accepted" : "unchanged", name);
        if (!counted) {
          note("a beacon out of order adds nothing");
        }
      } else if (step.kind === "save") {
        if (!presented) {
          continue;
        }

        const saved = yield* movedSave(clocked, sitting, shown, now);
        const lateBy = Option.exists(
          ranOutWith([{ at: now, session }]),
          (out) => !c.late && now - inFlightGraceMicros > out,
        );
        if (lateBy) {
          assert.isTrue(
            Result.isFailure(saved) &&
              saved.failure._tag === "refused" &&
              refusedBy(saved.failure.refused, ["Response in time"]),
            `${name}: a save past the run-out refused, ${Formatter.format(saved)}`,
          );
          note("a save past a part's run-out refused");
        } else {
          assert.isTrue(
            Result.isSuccess(saved) && saved.success._tag === "accepted",
            `${name}: ${Formatter.format(saved)}`,
          );
          sign(now);
          note("a save is a sign of presence");
        }
      } else if (step.kind === "cross") {
        if (open === 0) {
          const next = Option.getOrThrow(Arr.get(threeParts, open + 1)).entry;
          const crossed = yield* at(now, movedPresent(db, programs, { ...sitting, item: next }));
          assert.strictEqual(crossed._tag, "accepted", name);
          endThrough(open, now, "candidate");
          presented = true;
          sign(now);
          note("a move into the next part ends the part it leaves");
        }
      } else if (step.kind === "pause") {
        const paused = yield* at(
          now,
          presence.workload.pauseTest.once({ facts: {}, params: sitting }),
        );
        assert.strictEqual(paused._tag, "accepted", name);
        sign(now);
        now += BigInt(step.away);
        const resumed = yield* at(
          now,
          db.workload.resumeTest.once({ facts: {}, params: { ...sitting, item: shown } }),
        );
        assert.strictEqual(resumed._tag, "accepted", `${c.name}: the resumption at ${String(now)}`);
        session += 1;
        sessionStart = now;
        presented = c.late || Option.isNone(ranOutWith([]));
        sign(now);
        if (BigInt(step.away) <= presenceGraceMicros) {
          note("a pause and a resumption within the grace, the pause not counted");
        }
      } else {
        const through = step.kind === "end" ? open : threeParts.length - 1;
        const by = step.kind === "end" ? "candidate" : "event";
        const ended = yield* at(
          now,
          movedEndPart(db, programs, {
            ...sitting,
            by,
            part: Option.getOrThrow(Arr.get(threeParts, through)).identifier,
          }),
        );
        assert.strictEqual(ended._tag, "accepted", name);
        endThrough(through, now, by);
        presented = false;
      }
    }

    const windows = windowsOfSigns(signs);
    const want = threeParts.map((_, place) =>
      referenceClockOf(
        windows,
        Option.getOrThrow(Arr.get(spans, place)),
        Option.getOrThrow(Arr.get(c.allowances, place)),
      ),
    );

    const read = Arr.fromIterable(
      yield* db.workload.partClocksOf.once({ facts: {}, params: sitting }),
    ).flatMap((row) => Arr.fromIterable(row.parts));
    const capped = (clock: ReferenceClock, allowance: Allowance) =>
      allowance.kind === "budget" && clock.counted > allowance.micros
        ? allowance.micros
        : clock.counted;
    assert.deepStrictEqual<unknown>(
      read.map((row) => ({
        counted: String(row.counted),
        endedBy: endedByOf(row.standing),
        identifier: row.identifier,
        ranOut: ranOutOf(row.limit),
        state: stateOf(row.standing),
      })),
      threeParts.map(({ identifier }, place) => {
        const clock = Option.getOrThrow(Arr.get(want, place));

        return {
          counted: String(capped(clock, Option.getOrThrow(Arr.get(c.allowances, place)))),
          endedBy: Option.match(clock.endedBy, { onNone: () => [], onSome: (by) => [by] }),
          identifier,
          ranOut: Option.map(clock.ranOut, String),
          state: clock.state,
        };
      }),
      `${c.name}: each part's clock, as every application reads it, is the reference's`,
    );

    const places = new Map(read.map((row) => [row.part, row.identifier]));
    const onScreen = Arr.fromIterable(
      yield* db.workload.onScreenTimesOf.once({ facts: {}, params: { child } }),
    );
    const runOuts = Arr.fromIterable(
      yield* db.workload.onScreenRunOutsOf.once({ facts: {}, params: { child } }),
    );
    assert.deepStrictEqual<unknown>(
      threeParts.map(({ identifier }) => ({
        counted: String(
          onScreen
            .filter((row) => places.get(row.part) === identifier)
            .map((row) => row.micros)
            .reduce((sum, micros) => sum + BigInt(String(micros)), 0n),
        ),
        identifier,
        ranOut: runOuts
          .filter((row) => places.get(row.part) === identifier)
          .map((row) => String(row.at)),
      })),
      threeParts.map(({ identifier }, place) => {
        const clock = Option.getOrThrow(Arr.get(want, place));

        return {
          counted: String(clock.counted),
          identifier,
          ranOut: Option.match(clock.ranOut, { onNone: () => [], onSome: (out) => [String(out)] }),
        };
      }),
      `${c.name}: the clock's definition, linear in the windows, is the reference's`,
    );

    if (windows.some(([first, end]) => end - first > 1n)) {
      note("a part's time on screen across beacons within the grace");
    }

    if (windows.length > 1) {
      note("the candidate away past the grace, not counted");
    }

    for (const [place, clock] of want.entries()) {
      if (
        Option.exists(clock.ranOut, (out) =>
          windows.some(([first, end]) => first < out && out < end - 1n),
        )
      ) {
        note("a part's time ran out mid-stretch");
      }

      if (Option.contains(clock.endedBy, "time")) {
        note("a part ended by time");
      }

      if (Option.contains(clock.endedBy, "candidate")) {
        note("a part ended by the candidate");
      }

      if (Option.contains(clock.endedBy, "event")) {
        note("a part ended by an expected event");
      }

      if (
        Option.getOrThrow(Arr.get(c.allowances, place)).kind === "unlimited" &&
        clock.counted > 0n
      ) {
        note("an unlimited part never runs out");
      }

      if (clock.state !== "entry" && clock.counted === 0n) {
        note("a part entered and never on screen");
      }

      if (place > 0 && clock.state !== "entry" && clock.counted > 0n) {
        note("a later part's clock from the end of the part before it");
      }

      if (place === 2 && clock.state !== "entry" && clock.counted > 0n) {
        note("the third part's clock");
      }
    }
  });

/**
 * The microseconds of the first part's applied limit in the time limit cases: its `max-time`.
 */
const limitBudgetMicros = budgetOf(allowanceAt(firstPartSeconds, Option.none()));

/**
 * The time limit cases' instants after the first part's run-out, each a response or a
 * presentation of a member of the first part: at the in-flight grace's last microsecond, admitted,
 * and a microsecond past it, refused.
 */
const limitOffsets = [inFlightGraceMicros, inFlightGraceMicros + 1n] as const;

/**
 * One time limit case: two fresh children's sittings of the two-part timed test, each first part
 * limited to its `max-time` and each second unlimited, each candidate on screen from the entry (a
 * beacon every {@link presenceGraceMicros}) past the first part's run-out, so it runs out
 * mid-stretch, at the entry and its limit exactly; then, at `offset` past the run-out, a save of
 * the member the entry presented in the one and a presentation of another member of the part in
 * the other, each held to Table 7.40.3: by the run-out and the in-flight grace admitted, past it
 * refused ("Response in time", "Presented in time"). Each is the first call its sitting's clock
 * stamps past the run-out: a learner's calls stamp one instant each above the last its unit holds
 * (grizzle's README, Instants), so a save and a presentation of one sitting at one reading are
 * stamped a microsecond apart, the later past the offset. Then the save's candidate's move into
 * the second part with its finish, the candidate on screen across it, the first part ended by
 * time; and a beacon a second later, the second part's clock counting from the first part's end.
 *
 * @param offset - The save's and the presentation's microseconds past the run-out.
 * @param child - The case's fresh child, whose sitting the save is of; the presentation's is
 *   `${child}_shown`'s.
 */
const holdTimeLimit = (offset: bigint, child: string) =>
  Effect.gen(function* hold() {
    const name = `a save ${String(offset)} µs past the first part's run-out`;
    const { at, db, presence } = yield* clockedDb;
    const programs = storedProgramsOf(db);
    const began = clockStart + oneSecond;
    const ranOut = began + limitBudgetMicros;
    const arrives = ranOut + offset;
    const onScreen = (who: string) =>
      Effect.gen(function* enter() {
        const entering = { child: who, stage: toSittingKey(1n) };
        const taken = yield* takeTimedOf(PARTS_TIMED_TEST, entering, {
          first: allowanceAt(firstPartSeconds, Option.none()),
          second: allowanceAt(secondPartSeconds, Option.some({ _tag: "unlimited" })),
        });
        assert.strictEqual(taken._tag, "accepted", `${name}: the sitting of ${who}`);
        const entered = yield* at(
          began,
          db.workload.startTest.once({ facts: {}, params: { ...entering, item: "part-a" } }),
        );
        assert.strictEqual(entered._tag, "accepted", `${name}: the entry of ${who}`);
        yield* beaconsBetween(entering, began + presenceGraceMicros, arrives);

        return entering;
      });
    const sitting = yield* onScreen(child);
    const shownSitting = yield* onScreen(`${child}_shown`);

    const values = yield* cellRowsOf(new Map());
    const saved = yield* Effect.result(
      at(
        arrives,
        Effect.gen(function* anchored() {
          return yield* db.workload.saveTestItem.once({
            facts: {},
            params: {
              ...sitting,
              given: toBrowserReading(arrives),
              item: "part-a",
              ...values,
              ...(yield* saveAnchorOf(
                db.workload.answerInputs.once({
                  facts: {},
                  params: { child: sitting.child, item: "part-a", stage: sitting.stage },
                }),
              )),
            },
          });
        }),
      ),
    );
    const shown = yield* Effect.result(
      at(arrives, movedPresent(db, programs, { ...shownSitting, item: "part-b" })),
    );
    if (offset <= inFlightGraceMicros) {
      assert.isTrue(
        Result.isSuccess(saved) && saved.success._tag === "accepted",
        `${name}: the save admitted, got ${Formatter.format(saved)}`,
      );
      assert.isTrue(
        Result.isSuccess(shown) && shown.success._tag === "accepted",
        `${name}: the presentation admitted, got ${Formatter.format(shown)}`,
      );
    } else {
      assert.isTrue(
        Result.isFailure(saved) &&
          saved.failure._tag === "refused" &&
          refusedBy(saved.failure.refused, ["Response in time"]),
        `${name}: the save refused by "Response in time", got ${Formatter.format(saved)}`,
      );
      assert.isTrue(
        Result.isFailure(shown) &&
          shown.failure._tag === "refused" &&
          refusedBy(shown.failure.refused, ["Presented in time"]),
        `${name}: the presentation refused by "Presented in time", got ${Formatter.format(shown)}`,
      );
    }

    const moved = arrives + 2n;
    const stayed = yield* at(
      arrives + 1n,
      presence.workload.beaconTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(stayed._tag, "accepted", `${name}: a beacon before the move`);
    const crossed = yield* at(moved, movedPresent(db, programs, { ...sitting, item: "part-c" }));
    assert.strictEqual(crossed._tag, "accepted", `${name}: the move into the second part`);

    const later = yield* at(
      moved + oneSecond,
      presence.workload.beaconTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(later._tag, "accepted", `${name}: a beacon in the second part`);

    const read = Arr.fromIterable(
      yield* db.workload.partClocksOf.once({ facts: {}, params: sitting }),
    ).flatMap((row) => Arr.fromIterable(row.parts));
    assert.deepStrictEqual<unknown>(
      read.map((row) => ({
        budget: appliedLimitOf(row.limit),
        counted: String(row.counted),
        endedAt: endedAtOf(row.standing),
        endedBy: endedByOf(row.standing),
        identifier: row.identifier,
        ranOut: ranOutOf(row.limit),
        state: stateOf(row.standing),
        unlimited: row.limit.tag === "unlimited",
      })),
      [
        {
          budget: Option.some(String(limitBudgetMicros)),
          counted: String(limitBudgetMicros),
          endedAt: Option.some(moved),
          endedBy: ["time"],
          identifier: "first",
          ranOut: Option.some(String(ranOut)),
          state: "ended",
          unlimited: false,
        },
        {
          budget: Option.none(),
          counted: String(oneSecond),
          endedAt: Option.none(),
          endedBy: [],
          identifier: "second",
          ranOut: Option.none(),
          state: "open",
          unlimited: true,
        },
      ],
      `${name}: the first part ended by time at its run-out, mid-stretch, its counted time its limit, and the second part's clock from the first part's end, unlimited`,
    );
  });

/**
 * Where a part clock row's standing places it, as the reference states it: `entry`, `ended`, or
 * `open` for every open arm.
 *
 * @param standing - The row's standing.
 * @returns Its state.
 */
const stateOf = (standing: g.Infer<typeof PartStanding>): "entry" | "open" | "ended" =>
  standing.tag === "entry" || standing.tag === "ended" ? standing.tag : "open";

/**
 * Who or what ended a part, as the reference lists it: its end's `by`, none for a part not ended.
 *
 * @param standing - The row's standing.
 * @returns The end's `by`, or nothing.
 */
const endedByOf = (standing: g.Infer<typeof PartStanding>): readonly string[] =>
  standing.tag === "ended" ? [standing.by] : [];

/**
 * The instant a part's end, as the reference states it.
 *
 * @param standing - The row's standing.
 * @returns The end's instant, or none for a part not ended.
 */
const endedAtOf = (standing: g.Infer<typeof PartStanding>) =>
  standing.tag === "ended" ? Option.some(standing.at) : Option.none();

/**
 * The instant a part unlocks, as the reference states it: an open part's with a clock and a
 * minimum.
 *
 * @param standing - The row's standing.
 * @returns The unlock, or none where the standing projects none.
 */
const unlockAtOf = (standing: g.Infer<typeof PartStanding>): Option.Option<string> =>
  standing.tag === "openFloored" || standing.tag === "openTimedFloored"
    ? Option.some(String(standing.unlockAt))
    : Option.none();

/**
 * A part's run-out, as the reference states it.
 *
 * @param limit - The row's limit.
 * @returns The run-out's instant, or none where its time has not run out.
 */
const ranOutOf = (limit: g.Infer<typeof PartLimit>): Option.Option<string> =>
  limit.tag === "ranOut" ? Option.some(String(limit.at)) : Option.none();

/**
 * A part's applied limit, as the reference states it.
 *
 * @param limit - The row's limit.
 * @returns The applied limit, or none for an untimed or unlimited part.
 */
const appliedLimitOf = (limit: g.Infer<typeof PartLimit>): Option.Option<string> =>
  limit.tag === "budgeted" || limit.tag === "ranOut"
    ? Option.some(String(limit.micros))
    : Option.none();

/**
 * A part's minimum time, as the reference states it.
 *
 * @param minimum - The row's minimum.
 * @returns The minimum, or none for a part with no `min-time`.
 */
const minimumOf = (minimum: g.Infer<typeof PartFloor>): Option.Option<string> =>
  minimum.tag === "floored" ? Option.some(String(minimum.micros)) : Option.none();

/**
 * A sitting's parts as every application reads them (`partClockOf`), each by its identifier: its
 * state, its counted time, its run-out and who ended it.
 *
 * @param db - A runner Db.
 * @param sitting - The sitting's key.
 */
const clocksOf = (
  db: ClockedDb["db"],
  sitting: Readonly<{ child: string; stage: SittingKeyValue }>,
) =>
  Effect.map(db.workload.partClocksOf.once({ facts: {}, params: sitting }), (rows) =>
    Arr.fromIterable(rows)
      .flatMap((row) => Arr.fromIterable(row.parts))
      .map((row) => ({
        counted: String(row.counted),
        endedBy: endedByOf(row.standing),
        identifier: row.identifier,
        ranOut: ranOutOf(row.limit),
        state: stateOf(row.standing),
      })),
  );

/**
 * The start of each part of a test, by its identifier: what a part clock's row names it by.
 *
 * @param db - A runner Db.
 * @param path - The test.
 */
const partStartsOf = (db: ClockedDb["db"], path: string) =>
  Effect.map(
    db.workload.testPartsOf.once({ facts: {}, params: { package: PACKAGE, path } }),
    (rows) => new Map(Arr.fromIterable(rows).map((row) => [row.part, row.start])),
  );

/**
 * A part clock case's sitting: a fresh child's take of `path` with each timed part's allowance,
 * entered at `item` at {@link clockStart} plus a second, a sign of presence.
 *
 * @param path - The test.
 * @param child - The fresh child.
 * @param allowances - Each timed part's allowance, by its identifier.
 * @param item - The member the entry presents.
 */
const enteredTimed = (
  path: string,
  child: string,
  allowances: Readonly<Record<string, Allowance>>,
  item: string,
) =>
  Effect.gen(function* enter() {
    const clocked = yield* clockedDb;
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* takeTimedOf(path, sitting, allowances);
    assert.strictEqual(taken._tag, "accepted", `${child}: the sitting`);
    const began = clockStart + oneSecond;
    const entered = yield* clocked.at(
      began,
      clocked.db.workload.startTest.once({ facts: {}, params: { ...sitting, item } }),
    );
    assert.strictEqual(entered._tag, "accepted", `${child}: the entry`);

    return { ...clocked, began, programs: storedProgramsOf(clocked.db), sitting } as const;
  });

/**
 * The part clock's edges, each a fixed schedule on the moved clock, held to its reading
 * (`part-time-on-screen`, `end-by-time-derived`):
 *
 * - **A part between two beacons**: of three parts, the first ended a fifth of a second after the
 *   last beacon, the second half a second later, the next beacon a second after the last: the first
 *   counts to its end, the second its whole half second, and the third from the second's end (the
 *   beacon closes every part it passed).
 * - **An end behind a beacon**: a beacon that read a later instant commits before the end that read
 *   an earlier one; the end is accepted, and the part's clock stops at the beacon, the next part's
 *   starting there.
 * - **A resumption after the run-out**: the candidate paused after the part's time ran out and came
 *   back past the in-flight grace; the resumption opens a candidate session and presents nothing of
 *   the part, and the end that follows ends it by time, the sitting with it.
 * - **Late submission is each part's**: of a test whose first part allows late submission and whose
 *   second does not, a save past the first part's run-out and grace is admitted, and one past the
 *   second's refused ("Response in time").
 * - **Saves within the grace are presence**: a candidate who sends no beacon and saves within the
 *   grace of each save before runs out at the part's `max-time`, its save past the run-out and
 *   grace refused (reading `part-time-on-screen`: a sparser saver is credited nothing between its
 *   saves).
 */
const holdClockEdges = Effect.gen(function* clockEdges() {
  const second = oneSecond;

  {
    const name = "a part between two beacons";
    const { at, began, db, presence, programs, sitting } = yield* enteredTimed(
      PARTS_THREE_TEST,
      "user_ledgeredge_gap",
      {},
      "part-a",
    );
    const last = began + 100n * second;
    yield* beaconsBetween(sitting, began + second, last + 1n);
    const firstEnd = last + 2n * tenth;
    const secondEnd = last + 7n * tenth;
    const firstEnded = yield* at(
      firstEnd,
      movedEndPart(db, programs, { ...sitting, by: "candidate", part: "first" }),
    );
    assert.strictEqual(firstEnded._tag, "accepted", `${name}: the first part's end`);
    const secondEnded = yield* at(
      secondEnd,
      movedEndPart(db, programs, { ...sitting, by: "candidate", part: "second" }),
    );
    assert.strictEqual(secondEnded._tag, "accepted", `${name}: the second part's end`);

    const next = yield* at(
      last + second,
      presence.workload.beaconTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(next._tag, "accepted", `${name}: the beacon after both ends`);
    assert.deepStrictEqual<unknown>(
      yield* clocksOf(db, sitting),
      [
        { counted: String(firstEnd - began), identifier: "first", state: "ended" },
        { counted: String(secondEnd - firstEnd), identifier: "second", state: "ended" },
        { counted: String(last + second - secondEnd), identifier: "third", state: "open" },
      ].map((row) => ({
        ...row,
        endedBy: row.state === "ended" ? ["candidate"] : [],
        ranOut: Option.none(),
      })),
      `${name}: each part counts its own span of the window, the middle one its whole half second`,
    );
  }

  {
    const name = "an end behind a beacon";
    const { at, began, db, presence, programs, sitting } = yield* enteredTimed(
      PARTS_TEST,
      "user_ledgeredge_race",
      {},
      "part-a",
    );
    const end = began + 5n * second;
    yield* beaconsBetween(sitting, began + second, end);
    const ahead = end + 5n * tenth;
    const beaconed = yield* at(
      ahead,
      presence.workload.beaconTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(
      beaconed._tag,
      "accepted",
      `${name}: the beacon that read the later instant`,
    );
    const ended = yield* at(
      end,
      movedEndPart(db, programs, { ...sitting, by: "candidate", part: "first" }),
    );
    assert.strictEqual(ended._tag, "accepted", `${name}: the end behind it, never refused`);
    const after = yield* at(
      ahead + second,
      presence.workload.beaconTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(after._tag, "accepted", `${name}: a beacon in the second part`);
    assert.deepStrictEqual<unknown>(
      yield* clocksOf(db, sitting),
      [
        {
          counted: String(ahead - began),
          endedBy: ["candidate"],
          identifier: "first",
          ranOut: Option.none(),
          state: "ended",
        },
        {
          counted: String(second),
          endedBy: [],
          identifier: "second",
          ranOut: Option.none(),
          state: "open",
        },
      ],
      `${name}: the first part stops at the beacon committed before its end, the second starts there`,
    );
  }

  {
    const name = "a resumption after the run-out";
    const budget = budgetOf(allowanceAt(maxTimeSeconds, Option.none()));
    const clocked = yield* enteredTimed(
      TIMED_TEST,
      "user_ledgeredge_resume",
      { part: allowanceAt(maxTimeSeconds, Option.none()) },
      MEMBER,
    );
    const { at, began, db, presence, programs, sitting } = clocked;
    const ranOut = began + budget;
    yield* beaconsBetween(sitting, began + second, ranOut + second);
    const paused = yield* at(
      ranOut + second,
      presence.workload.pauseTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(paused._tag, "accepted", `${name}: the pause after the run-out`);
    const back = ranOut + second + inFlightGraceMicros + second;
    const resumed = yield* at(
      back,
      db.workload.resumeTest.once({ facts: {}, params: { ...sitting, item: MEMBER } }),
    );
    assert.deepStrictEqual<unknown>(
      {
        entered: entryInstantsOf(resumed.reads),
        kind: resumed._tag,
        standing: standingsOf(resumed.reads),
      },
      { entered: [], kind: "accepted", standing: ["open"] },
      `${name}: the resumption opens a session and presents nothing of the part that ran out`,
    );
    const ended = yield* at(
      back + 1n,
      movedEndPart(db, programs, { ...sitting, by: "event", part: "part" }),
    );
    assert.strictEqual(ended._tag, "accepted", `${name}: the end after it`);
    assert.deepStrictEqual<unknown>(
      yield* clocksOf(db, sitting),
      [
        {
          counted: String(budget),
          endedBy: ["time"],
          identifier: "part",
          ranOut: Option.some(String(ranOut)),
          state: "ended",
        },
      ],
      `${name}: the part ended by time, the sitting with it`,
    );
  }

  {
    const name = "late submission is each part's";
    const clocked = yield* enteredTimed(
      PARTS_MIXED_LATE_TEST,
      "user_ledgeredge_late",
      {
        first: allowanceAt(firstPartSeconds, Option.none()),
        second: allowanceAt(secondPartSeconds, Option.none()),
      },
      "part-a",
    );
    const { at, began, db, programs, sitting } = clocked;
    const firstOut = began + budgetOf(allowanceAt(firstPartSeconds, Option.none()));
    yield* beaconsBetween(sitting, began + second, firstOut + inFlightGraceMicros + second);
    const late = yield* movedSave(
      clocked,
      sitting,
      "part-a",
      firstOut + inFlightGraceMicros + second,
    );
    assert.isTrue(
      Result.isSuccess(late) && late.success._tag === "accepted",
      `${name}: the first part allows late submission, got ${Formatter.format(late)}`,
    );
    const moved = firstOut + inFlightGraceMicros + 2n * second;
    const crossed = yield* at(moved, movedPresent(db, programs, { ...sitting, item: "part-c" }));
    assert.strictEqual(crossed._tag, "accepted", `${name}: the move into the second part`);
    const secondOut = moved + budgetOf(allowanceAt(secondPartSeconds, Option.none()));
    yield* beaconsBetween(sitting, moved + second, secondOut + inFlightGraceMicros + second);
    const refused = yield* movedSave(
      clocked,
      sitting,
      "part-c",
      secondOut + inFlightGraceMicros + second,
    );
    assert.isTrue(
      Result.isFailure(refused) &&
        refused.failure._tag === "refused" &&
        refusedBy(refused.failure.refused, ["Response in time"]),
      `${name}: the second part does not, refused by "Response in time", got ${Formatter.format(refused)}`,
    );
  }

  {
    const name = "saves within the grace are presence";
    const budget = budgetOf(allowanceAt(maxTimeSeconds, Option.none()));
    const clocked = yield* enteredTimed(
      TIMED_TEST,
      "user_ledgeredge_saves",
      { part: allowanceAt(maxTimeSeconds, Option.none()) },
      MEMBER,
    );
    const { began, db, sitting } = clocked;
    const ranOut = began + budget;
    for (
      let instant = began + 2n * second;
      instant <= ranOut + inFlightGraceMicros;
      instant += 2n * second
    ) {
      const saved = yield* movedSave(clocked, sitting, MEMBER, instant);
      assert.isTrue(
        Result.isSuccess(saved) && saved.success._tag === "accepted",
        `${name}: the save at ${String(instant - began)} µs, got ${Formatter.format(saved)}`,
      );
    }

    const past = yield* movedSave(clocked, sitting, MEMBER, ranOut + inFlightGraceMicros + second);
    assert.isTrue(
      Result.isFailure(past) &&
        past.failure._tag === "refused" &&
        refusedBy(past.failure.refused, ["Response in time"]),
      `${name}: a save past the run-out and the grace refused, got ${Formatter.format(past)}`,
    );
    assert.deepStrictEqual<unknown>(
      Arr.map(yield* clocksOf(db, sitting), (row) => row.ranOut),
      [Option.some(String(ranOut))],
      `${name}: with no beacon, the part runs out at its max-time`,
    );
  }
});

/**
 * A part's minimum time (reading `min-time-floor`, Table 7.40.1, D4 = A), each on the moved clock
 * over the one-part test with a `min-time` of {@link minimumSeconds} ({@link MIN_TEST}):
 *
 * - **The refusal and the unlock**: on screen from the entry, a beacon a second apart, the
 *   candidate's end two and a half seconds in is refused ("Ended past its minimum"), and the part's
 *   clock reads its unlock at the entry and the minimum (`unlockAt`); a beacon past it, and the
 *   candidate's end is admitted.
 * - **An expected event's end**: the delivery's end of the sitting a second in, below the minimum, is
 *   admitted: the minimum binds the candidate alone.
 * - **An end at the minimum exactly** is admitted: the counted time at or above it.
 * - **An unlock past banked time**: paused and resumed, the clock's earlier stretch banked, the
 *   unlock is the resumption and what the minimum has left past the banked time, and the row gives
 *   the part's `minimum`.
 * - **A minimum never scaled**: a part of `min-time` 2 and `max-time` 4 taken with its limit doubled
 *   unlocks at 2 seconds, refuses an end before it and admits one at it.
 * - **A test of parts** ({@link PARTS_MIN_TEST}, its first part's minimum its maximum): a move out of
 *   the first part below its minimum and an end through the last part are refused; after the first
 *   part's run-out, an end through the last part is still refused, its second part never entered
 *   and so below its minimum, which only the rule of a part with no clock judges, and an end of the
 *   first part is admitted, its end by time.
 */
const holdMinimum = Effect.gen(function* minimum() {
  const second = oneSecond;
  const floor = BigInt(minimumSeconds) * second;

  {
    const name = "the refusal and the unlock";
    const { at, began, db, presence, programs, sitting } = yield* enteredTimed(
      MIN_TEST,
      "user_ledgermin_unlock",
      {},
      MEMBER,
    );
    yield* beaconsBetween(sitting, began + second, began + 2n * second + 1n);
    const unlock = yield* db.workload.partClocksOf.once({ facts: {}, params: sitting });
    assert.deepStrictEqual<unknown>(
      Arr.fromIterable(unlock)
        .flatMap((row) => Arr.fromIterable(row.parts))
        .map((row) => unlockAtOf(row.standing)),
      [Option.some(String(began + floor))],
      `${name}: the part unlocks at its entry and its minimum`,
    );
    const early = yield* Effect.result(
      at(
        began + 2n * second + 5n * tenth,
        movedEndPart(db, programs, { ...sitting, by: "candidate", part: "part" }),
      ),
    );
    assert.isTrue(
      Result.isFailure(early) &&
        early.failure._tag === "refused" &&
        refusedLawsOf(early.failure.refused).some(
          ({ law }) => law.kind === "check" && law.name === "Ended_past_its_minimum",
        ),
      `${name}: the candidate's end below the minimum refused, got ${Formatter.format(early)}`,
    );
    const past = yield* at(
      began + floor + second,
      presence.workload.beaconTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(past._tag, "accepted", `${name}: a beacon past the minimum`);
    const ended = yield* at(
      began + floor + second + 1n,
      movedEndPart(db, programs, { ...sitting, by: "candidate", part: "part" }),
    );
    assert.strictEqual(ended._tag, "accepted", `${name}: the candidate's end past the minimum`);
  }

  {
    const name = "an expected event's end";
    const { at, began, db, programs, sitting } = yield* enteredTimed(
      MIN_TEST,
      "user_ledgermin_event",
      {},
      MEMBER,
    );
    const ended = yield* at(
      began + second,
      movedEndPart(db, programs, { ...sitting, by: "event", part: "part" }),
    );
    assert.strictEqual(ended._tag, "accepted", `${name}: the delivery's end below the minimum`);
  }

  {
    const name = "an end at its minimum exactly";
    const { at, began, db, presence, programs, sitting } = yield* enteredTimed(
      MIN_TEST,
      "user_ledgermin_exact",
      {},
      MEMBER,
    );
    const beaconed = yield* at(
      began + floor,
      presence.workload.beaconTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(beaconed._tag, "accepted", `${name}: a beacon the grace after the entry`);
    const ended = yield* at(
      began + floor + 1n,
      movedEndPart(db, programs, { ...sitting, by: "candidate", part: "part" }),
    );
    assert.strictEqual(ended._tag, "accepted", `${name}: counted its minimum exactly, admitted`);
  }

  {
    const name = "an unlock past banked time";
    const { at, began, db, presence, sitting } = yield* enteredTimed(
      MIN_TEST,
      "user_ledgermin_banked",
      {},
      MEMBER,
    );
    yield* beaconsBetween(sitting, began + second, began + second + 1n);
    const pausedAt = began + 15n * tenth;
    const paused = yield* at(
      pausedAt,
      presence.workload.pauseTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(paused._tag, "accepted", `${name}: the pause`);
    const back = began + 5n * second;
    const resumed = yield* at(
      back,
      db.workload.resumeTest.once({ facts: {}, params: { ...sitting, item: MEMBER } }),
    );
    assert.strictEqual(resumed._tag, "accepted", `${name}: the resumption`);
    assert.deepStrictEqual<unknown>(
      Arr.fromIterable(yield* db.workload.partClocksOf.once({ facts: {}, params: sitting }))
        .flatMap((row) => Arr.fromIterable(row.parts))
        .map((row) => ({
          minimum: minimumOf(row.minimum),
          unlockAt: unlockAtOf(row.standing),
        })),
      [
        {
          minimum: Option.some(String(floor)),
          unlockAt: Option.some(String(back + floor - (pausedAt - began))),
        },
      ],
      `${name}: the unlock is the resumption and what the minimum has left past the banked time`,
    );
  }

  {
    const name = "a minimum never scaled";
    const { at, began, db, presence, programs, sitting } = yield* enteredTimed(
      MIN_MAX_TEST,
      "user_ledgermin_scaled",
      {
        part: allowanceAt(
          4,
          Option.some(
            Schema.decodeSync(TestingTimeAllowance)({ _tag: "time-multiplier", multiplier: 2 }),
          ),
        ),
      },
      MEMBER,
    );
    const least = 2n * second;
    assert.deepStrictEqual<unknown>(
      Arr.fromIterable(yield* db.workload.partClocksOf.once({ facts: {}, params: sitting }))
        .flatMap((row) => Arr.fromIterable(row.parts))
        .map((row) => ({
          budget: appliedLimitOf(row.limit),
          minimum: minimumOf(row.minimum),
          unlockAt: unlockAtOf(row.standing),
        })),
      [
        {
          budget: Option.some(String(8n * second)),
          minimum: Option.some(String(least)),
          unlockAt: Option.some(String(began + least)),
        },
      ],
      `${name}: the limit doubled, the minimum its min-time`,
    );
    yield* beaconsBetween(sitting, began + second, began + second + 1n);
    const early = yield* Effect.result(
      at(
        began + 15n * tenth,
        movedEndPart(db, programs, { ...sitting, by: "candidate", part: "part" }),
      ),
    );
    assert.isTrue(
      Result.isFailure(early) &&
        early.failure._tag === "refused" &&
        refusedLawsOf(early.failure.refused).some(
          ({ law }) => law.kind === "check" && law.name === "Ended_past_its_minimum",
        ),
      `${name}: an end below the minimum refused, got ${Formatter.format(early)}`,
    );
    const beaconed = yield* at(
      began + least,
      presence.workload.beaconTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(beaconed._tag, "accepted", `${name}: a beacon at the minimum`);
    const ended = yield* at(
      began + least + 1n,
      movedEndPart(db, programs, { ...sitting, by: "candidate", part: "part" }),
    );
    assert.strictEqual(ended._tag, "accepted", `${name}: the end at the minimum, not the doubled`);
  }

  const partsAllowance = { first: allowanceAt(2, Option.none()) };

  {
    const name = "a move out of a part below its minimum";
    const { at, began, db, presence, programs, sitting } = yield* enteredTimed(
      PARTS_MIN_TEST,
      "user_ledgermin_cross",
      partsAllowance,
      "part-a",
    );
    const beaconed = yield* at(
      began + second,
      presence.workload.beaconTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(beaconed._tag, "accepted", `${name}: a beacon`);
    const crossed = yield* Effect.result(
      at(began + 15n * tenth, movedPresent(db, programs, { ...sitting, item: "part-c" })),
    );
    assert.isTrue(
      Result.isFailure(crossed) &&
        crossed.failure._tag === "refused" &&
        refusedLawsOf(crossed.failure.refused).some(
          ({ law }) => law.kind === "check" && law.name === "Ended_past_its_minimum",
        ),
      `${name}: refused by Ended_past_its_minimum, got ${Formatter.format(crossed)}`,
    );
  }

  {
    const name = "an end through the last part below the minimums";
    const { at, began, db, presence, programs, sitting } = yield* enteredTimed(
      PARTS_MIN_TEST,
      "user_ledgermin_through",
      partsAllowance,
      "part-a",
    );
    const beaconed = yield* at(
      began + second,
      presence.workload.beaconTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(beaconed._tag, "accepted", `${name}: a beacon`);
    const ended = yield* Effect.result(
      at(
        began + 15n * tenth,
        movedEndPart(db, programs, { ...sitting, by: "candidate", part: "second" }),
      ),
    );
    assert.isTrue(
      Result.isFailure(ended) &&
        ended.failure._tag === "refused" &&
        refusedLawsOf(ended.failure.refused).some(
          ({ law }) => law.kind === "check" && law.name === "Ended_past_its_minimum",
        ),
      `${name}: refused by Ended_past_its_minimum, got ${Formatter.format(ended)}`,
    );
  }

  {
    const name = "an end after the run-out of a part whose minimum is its maximum";
    const { at, began, db, programs, sitting } = yield* enteredTimed(
      PARTS_MIN_TEST,
      "user_ledgermin_runout",
      partsAllowance,
      "part-a",
    );
    yield* beaconsBetween(sitting, began + second, began + 4n * second + 1n);
    const through = yield* Effect.result(
      at(
        began + 45n * tenth,
        movedEndPart(db, programs, { ...sitting, by: "candidate", part: "second" }),
      ),
    );
    assert.isTrue(
      Result.isFailure(through) &&
        through.failure._tag === "refused" &&
        refusedLawsOf(through.failure.refused).some(
          ({ law }) => law.kind === "check" && law.name === "Ended_past_its_minimum",
        ),
      `${name}: the candidate's end through the second part, the first's minimum met and the second unentered at 0 of its 1 s, refused by Ended_past_its_minimum, got ${Formatter.format(through)}`,
    );
    const ended = yield* at(
      began + 45n * tenth,
      movedEndPart(db, programs, { ...sitting, by: "candidate", part: "first" }),
    );
    assert.strictEqual(ended._tag, "accepted", `${name}: admitted`);
    assert.deepStrictEqual<unknown>(
      Arr.fromIterable(yield* db.workload.partClocksOf.once({ facts: {}, params: sitting }))
        .flatMap((row) => Arr.fromIterable(row.parts))
        .map((row) => endedByOf(row.standing)),
      [["time"], []],
      `${name}: the first part ended by time`,
    );
  }
});

/**
 * Each law of the part clock and its limit, witnessed refusing a write that breaks it, each held
 * to the one check that refuses it by its name, so a mutant that drops the check fails here:
 *
 * - At the take: a timed part with no allowance ("Timed part budgeted"), a limit of an untimed part
 *   ("Budget of a timed part"), both a limit and the unlimited grant ("One budget a part"), a limit
 *   a microsecond below the `max-time`, and a fractional `max-time`'s limit rounded to the nearest
 *   microsecond, below it ("Budget never below its limit"), beside its ceiling, admitted.
 * - On the clock and the windows, as host rows (`clockFacts`), each over a clock the signs left:
 *   Clock_from_nothing, Clock_to_its_cut, Clock_from_its_cut, a clock with no earlier stretch
 *   ("Stretches in turn"), Clock_past_its_stretches, Clock_at_the_latest_window, Latest_is_last,
 *   Window_after_window, an earlier stretch short of its window's end and a later one starting
 *   after its window's first sign ("Clock on screen", into Presence), Stretch_from_its_cut,
 *   Clock_window_in_turn, a stretch skipping a window ("Stretches in turn") or banked past the one
 *   before it ("Banked time", each into PartStretch), Clock_banked, Clock_from_its_anchor, a clock
 *   of a part not started ("Clock on screen", into ClockReach, whose every row is of a started
 *   part), Rolled_below_its_budget, Unclocked_open_part_unseen, Clock_to_its_last_window (the
 *   window the sitting's latest and the second part's clock in it from the first's stop, so the
 *   first part's clock alone is short of it), Unclocked_ended_part_unseen (the entry's window grown
 *   past the first part's stop, that part's clock given to its cut, one past the stop, so the
 *   second part, started there and ended with no sign, alone is credited with no clock; its anchor
 *   crediting the part, and a one-sign window after the anchor with a later one crediting it),
 *   Stretch_from_nothing, a gap in the windows' ordinals and a window whose record of the one
 *   before it is false ("Windows in turn"), a latest window that is no window ("Latest window"), an
 *   ended part's stretch past its stop (Clock_to_its_cut), Window_in_its_session_order,
 *   Window_from_its_session, Window_to_its_suspension (the suspended session's latest window
 *   restated past the suspension with the clock in it, before the resumption), a session's last
 *   window in another session and a session's last window with a later window of the session after
 *   it ("Latest window"), and a window of no candidate session, of a sitting never entered, beside
 *   its latest window and its session's last ("Window in its session"), each containment pinned by
 *   its law and its two relations. A window of a sitting with no latest window or of a session with
 *   no last window is no write these host rows make alone: a visit is written in one statement with
 *   its window, its session's last and its sitting's latest (`#ledger/sitting-programs.ts`
 *   presenceAt), and they state no visit, so such a window breaks "Window in its session" too, and
 *   a refused foreign key names the law of the one constraint PostgreSQL tried, whichever it tried
 *   first. A sitting with no latest window is witnessed apart, the latest window the signs left
 *   deleted (`latestCleared`), the sitting's windows kept ("Latest window", into PresenceLatest).
 * - On an end, as host rows (`endFacts`, each with the read its grade names): an end at a window the
 *   sitting does not have ("End at a window") and an end whose reach is past its window's end or at
 *   its first sign (End_within_its_window), the entry's window ending a microsecond past its last
 *   beacon, six seconds in, each beacon within the grace of the sign before it growing it
 *   (`presenceGraceMicros`).
 */
const holdClockLaws = Effect.gen(function* clockLaws() {
  const second = oneSecond;
  const refusedOn = (
    outcome: Result.Result<unknown, Readonly<{ _tag: string }>>,
    by: boolean,
    law: LedgerLawName,
    what: string,
  ) => {
    assert.isTrue(by, `${what}: refused by "${law}", got ${Formatter.format(outcome)}`);
  };

  const { db } = yield* clockedDb;
  const takeOf = (
    path: string,
    child: string,
    budgets: readonly (readonly [string, bigint])[],
    unlimited: readonly string[],
  ) =>
    Effect.gen(function* take() {
      const starts = yield* partStartsOf(db, path);
      const sitting = { child, stage: toSittingKey(1n) };
      const startOf = (identifier: string) =>
        Option.getOrThrow(Option.fromUndefinedOr(starts.get(identifier)));

      return yield* Effect.result(
        db.workload.takeTimed.once({
          facts: {
            insert: {
              PartBudget: rowsOf(
                "PartBudget",
                budgets.map(([identifier, micros]) => ({
                  ...sitting,
                  micros,
                  part: startOf(identifier),
                })),
              ),
              PartUnlimited: rowsOf(
                "PartUnlimited",
                unlimited.map((identifier) => ({ ...sitting, part: startOf(identifier) })),
              ),
            },
          },
          params: { ...sitting, package: PACKAGE, path, seed: DECISION },
        }),
      );
    });
  {
    const outcome = yield* takeOf(
      PARTS_TIMED_TEST,
      "user_ledgerlaw_unbudgeted",
      [["first", 4_000_000n]],
      [],
    );
    refusedOn(
      outcome,
      Result.isFailure(outcome) &&
        outcome.failure._tag === "refused" &&
        refusedBy(outcome.failure.refused, ["Timed part budgeted"]),
      "Timed part budgeted",
      "a timed part with no allowance",
    );
  }
  {
    const outcome = yield* takeOf(
      PARTS_TEST,
      "user_ledgerlaw_untimed",
      [["first", 4_000_000n]],
      [],
    );
    refusedOn(
      outcome,
      Result.isFailure(outcome) &&
        outcome.failure._tag === "refused" &&
        refusedBy(outcome.failure.refused, ["Budget of a timed part"]),
      "Budget of a timed part",
      "a limit of an untimed part",
    );
  }
  {
    const outcome = yield* takeOf(
      TIMED_TEST,
      "user_ledgerlaw_twice",
      [["part", 10_000_000n]],
      ["part"],
    );
    refusedOn(
      outcome,
      Result.isFailure(outcome) &&
        outcome.failure._tag === "refused" &&
        refusedBy(outcome.failure.refused, ["One budget a part"]),
      "One budget a part",
      "a part's limit beside its unlimited grant",
    );
  }
  {
    const outcome = yield* takeOf(TIMED_TEST, "user_ledgerlaw_below", [["part", 9_999_999n]], []);
    refusedOn(
      outcome,
      Result.isFailure(outcome) &&
        outcome.failure._tag === "refused" &&
        refusedBy(outcome.failure.refused, ["Budget never below its limit"]),
      "Budget never below its limit",
      "a limit a microsecond below the max-time",
    );
  }
  {
    const outcome = yield* takeOf(
      FRACTION_TEST,
      "user_ledgerlaw_rounded",
      [["part", 1_000_000n]],
      [],
    );
    refusedOn(
      outcome,
      Result.isFailure(outcome) &&
        outcome.failure._tag === "refused" &&
        refusedBy(outcome.failure.refused, ["Budget never below its limit"]),
      "Budget never below its limit",
      "a fractional max-time's limit rounded to the nearest microsecond",
    );
  }
  const ceiling = budgetOf(allowanceAt(Number(fractionSeconds), Option.none()));
  const admitted = yield* takeOf(FRACTION_TEST, "user_ledgerlaw_ceiling", [["part", ceiling]], []);
  assert.isTrue(
    Result.isSuccess(admitted) && admitted.success._tag === "accepted" && ceiling === 1_000_001n,
    `the fractional max-time's ceiling, ${String(ceiling)} µs, admitted, got ${Formatter.format(admitted)}`,
  );

  /**
   * A part clock's host rows over a sitting's first part, each a field set of one row: its clock
   * (`PartClock`, put), its earlier stretches (`PartStretch`), windows inserted or moved
   * (`Presence`, put), its latest window (`PresenceLatest`, put), each session's last
   * (`PresenceSessionLast`, put), each window `[start, end)` at an
   * ordinal in candidate session 0 unless it names one. A window's record of the one before it and
   * its session's start are the stored windows' where the rows leave them out: the end and session
   * of the window before it, among the rows or the sitting's, and the start its session's windows
   * record (the child's first window's, of another sitting, where the sitting has none), so each
   * row is a true one but for what it states.
   */
  type ClockRows = Readonly<{
    clock?: readonly Readonly<{
      banked: bigint;
      end: bigint;
      n: bigint;
      part?: bigint;
      start: bigint;
      window: bigint;
    }>[];
    latest?: readonly bigint[];
    sessions?: readonly Readonly<{ k: bigint; n: bigint }>[];
    stretches?: readonly Readonly<{
      before: bigint;
      end: bigint;
      n: bigint;
      start: bigint;
      window: bigint;
    }>[];
    windows?: readonly Readonly<{
      end: bigint;
      k?: bigint;
      n: bigint;
      priorEnd?: bigint;
      start: bigint;
    }>[];
  }>;
  const factsAt = (
    clocked: ClockedDb,
    sitting: Readonly<{ child: string; stage: SittingKeyValue }>,
    part: bigint,
    instant: bigint,
    rows: ClockRows,
  ) =>
    Effect.gen(function* facts() {
      const childs = Arr.fromIterable(
        yield* clocked.db.workload.windowsOf.once({
          facts: {},
          params: { child: sitting.child },
        }),
      );
      const stored = childs.filter((row) => row.stage === sitting.stage);
      const windowOf = (n: bigint) => {
        const given = (rows.windows ?? []).find((row) => row.n === n);
        const kept = stored.find((row) => row.n === n);

        return given === undefined
          ? kept === undefined
            ? undefined
            : { end: kept.to, k: kept.k }
          : { end: given.end, k: given.k ?? 0n };
      };
      const beganOf = (k: bigint) =>
        (stored.find((row) => row.k === k) ?? Option.getOrThrow(Arr.head(childs))).began;
      const kOf = (n: bigint) => windowOf(n)?.k ?? 0n;

      return yield* Effect.result(
        clocked.at(
          instant,
          clocked.presence.workload.clockFacts.once({
            facts: {
              insert: {
                PartStretch: rowsOf(
                  "PartStretch",
                  (rows.stretches ?? []).map(({ before, end, n, start, window }) => ({
                    ...sitting,
                    before,
                    during: { end, start },
                    n,
                    part,
                    window,
                  })),
                ),
              },
              put: {
                PartClock: rowsOf(
                  "PartClock",
                  (rows.clock ?? []).map(({ banked, end, n, part: other, start, window }) => ({
                    ...sitting,
                    banked,
                    during: { end, start },
                    n,
                    part: other ?? part,
                    window,
                  })),
                ),
                Presence: rowsOf(
                  "Presence",
                  (rows.windows ?? []).map(({ end, k, n, priorEnd, start }) => {
                    const session = k ?? 0n;
                    const before = n === 0n ? undefined : windowOf(n - 1n);

                    return {
                      ...sitting,
                      began: beganOf(session),
                      during: { end, start },
                      k: session,
                      n,
                      priorEnd: priorEnd ?? before?.end ?? start,
                      priorK: before?.k ?? session,
                    };
                  }),
                ),
                PresenceLatest: rowsOf(
                  "PresenceLatest",
                  (rows.latest ?? []).map((n) => ({ ...sitting, k: kOf(n), n })),
                ),
                PresenceSessionLast: rowsOf(
                  "PresenceSessionLast",
                  (rows.sessions ?? (rows.latest ?? []).map((n) => ({ k: kOf(n), n }))).map(
                    ({ k, n }) => ({ ...sitting, k, n }),
                  ),
                ),
              },
            },
            params: {},
          }),
        ),
      );
    });
  type FactsFailure =
    Effect.Success<ReturnType<typeof factsAt>> extends Result.Result<unknown, infer E> ? E : never;
  const refusedAt = (
    outcome: Result.Result<unknown, FactsFailure>,
    check: string,
    what: string,
  ) => {
    assert.isTrue(
      Result.isFailure(outcome) &&
        outcome.failure._tag === "refused" &&
        refusedLawsOf(outcome.failure.refused).some(
          ({ law }) => law.kind === "check" && law.name === check,
        ),
      `${what}: refused by the check ${check}, got ${Formatter.format(outcome)}`,
    );
  };
  const refusedInto = (
    outcome: Result.Result<unknown, FactsFailure>,
    containment: Readonly<{ from: string; law: LedgerLawName; to: string }>,
    what: string,
  ) => {
    const { from, law: name, to } = containment;
    assert.isTrue(
      Result.isFailure(outcome) &&
        outcome.failure._tag === "refused" &&
        refusedLawsOf(outcome.failure.refused).some(
          ({ law }) =>
            law.kind === "contained" &&
            law.entry.name === name &&
            law.from.relation === from &&
            law.to.relation === to,
        ),
      `${what}: refused by "${name}", a containment of ${from} in ${to}, got ${Formatter.format(outcome)}`,
    );
  };

  const clocked = yield* enteredTimed(
    PARTS_TIMED_TEST,
    "user_ledgerlaw_clock",
    {
      first: allowanceAt(firstPartSeconds, Option.none()),
      second: allowanceAt(secondPartSeconds, Option.some({ _tag: "unlimited" })),
    },
    "part-a",
  );
  const { at, began, sitting } = clocked;
  const starts = yield* partStartsOf(clocked.db, PARTS_TIMED_TEST);
  const first = Option.getOrThrow(Option.fromUndefinedOr(starts.get("first")));
  const secondPart = Option.getOrThrow(Option.fromUndefinedOr(starts.get("second")));
  const beaconed = yield* at(
    began + second,
    clocked.presence.workload.beaconTest.once({ facts: {}, params: sitting }),
  );
  assert.strictEqual(beaconed._tag, "accepted", "the beacon a second after the entry");
  const reach = began + second + 1n;
  const credit = reach - began - 1n;
  const now = began + 2n * second;
  const factsOf = (rows: ClockRows) => factsAt(clocked, sitting, first, now, rows);
  const later = (n: bigint) => ({
    end: began + (10n * n + 1n) * second,
    n,
    start: began + 10n * n * second,
  });
  const width = second - 1n;
  const clockAt = (window: bigint, n: bigint, banked: bigint) => {
    const { end, start } = later(window);

    return { banked, end, n, start, window };
  };
  const firstStretch = { before: 0n, end: reach, n: 0n, start: began, window: 0n };

  refusedAt(
    yield* factsOf({
      clock: [{ banked: 1_000_000_000n, end: reach, n: 0n, start: began, window: 0n }],
    }),
    "Clock_from_nothing",
    "banked time at the first stretch",
  );
  refusedAt(
    yield* factsOf({ clock: [{ banked: 0n, end: reach - 1n, n: 0n, start: began, window: 0n }] }),
    "Clock_to_its_cut",
    "a current stretch short of its window's end",
  );
  refusedAt(
    yield* factsOf({ clock: [{ banked: 0n, end: reach, n: 0n, start: began + 1n, window: 0n }] }),
    "Clock_from_its_cut",
    "a current stretch starting after its window's cut",
  );
  {
    const outcome = yield* factsOf({
      clock: [{ banked: 0n, end: reach, n: 1n, start: began, window: 0n }],
    });
    assert.isTrue(
      Result.isFailure(outcome) &&
        outcome.failure._tag === "refused" &&
        refusedBy(outcome.failure.refused, ["Stretches in turn"]),
      `a clock at its second stretch with no first: refused by "Stretches in turn", got ${Formatter.format(outcome)}`,
    );
  }
  refusedAt(
    yield* factsOf({
      clock: [{ banked: 0n, end: reach, n: 0n, start: began, window: 0n }],
      stretches: [firstStretch],
    }),
    "Clock_past_its_stretches",
    "a stretch at the clock's own place",
  );
  refusedAt(
    yield* factsOf({ latest: [1n], windows: [later(1n)] }),
    "Clock_at_the_latest_window",
    "a window after the open clock's that it does not hold",
  );
  refusedAt(
    yield* factsOf({ windows: [later(1n)] }),
    "Latest_is_last",
    "a window past the sitting's latest",
  );
  refusedAt(
    yield* factsOf({
      clock: [{ banked: credit, end: reach, n: 1n, start: began + 1n, window: 1n }],
      latest: [1n],
      stretches: [firstStretch],
      windows: [{ end: reach, n: 1n, start: began + 1n }],
    }),
    "Window_after_window",
    "a window overlapping the one before it",
  );
  refusedInto(
    yield* factsOf({
      clock: [clockAt(1n, 1n, credit - 1n)],
      latest: [1n],
      stretches: [{ ...firstStretch, end: reach - 1n }],
      windows: [later(1n)],
    }),
    { from: "PartStretch", law: "Clock on screen", to: "Presence" },
    "an earlier stretch short of its window's end",
  );
  refusedAt(
    yield* factsOf({
      clock: [clockAt(1n, 1n, credit - 1n)],
      latest: [1n],
      stretches: [{ ...firstStretch, start: began + 1n }],
      windows: [later(1n)],
    }),
    "Stretch_from_its_cut",
    "an earlier stretch starting after its window's cut",
  );
  refusedAt(
    yield* factsOf({
      clock: [clockAt(2n, 1n, credit)],
      latest: [2n],
      stretches: [firstStretch],
      windows: [later(1n), later(2n)],
    }),
    "Clock_window_in_turn",
    "a clock skipping a window after its last stretch's",
  );
  refusedInto(
    yield* factsOf({
      clock: [clockAt(3n, 2n, credit + width)],
      latest: [3n],
      stretches: [firstStretch, { ...later(2n), before: credit, n: 1n, window: 2n }],
      windows: [later(1n), later(2n), later(3n)],
    }),
    { from: "PartStretch", law: "Stretches in turn", to: "PartStretch" },
    "a stretch skipping a window after the one before it",
  );
  refusedInto(
    yield* factsOf({
      clock: [clockAt(2n, 2n, credit + 1n + width)],
      latest: [2n],
      stretches: [firstStretch, { ...later(1n), before: credit + 1n, n: 1n, window: 1n }],
      windows: [later(1n), later(2n)],
    }),
    { from: "PartStretch", law: "Banked time", to: "PartStretch" },
    "a stretch banked past the stretches before it",
  );
  refusedInto(
    yield* factsOf({
      clock: [clockAt(2n, 2n, credit + width - 1n)],
      latest: [2n],
      stretches: [
        firstStretch,
        { ...later(1n), before: credit, n: 1n, start: later(1n).start + 1n, window: 1n },
      ],
      windows: [later(1n), later(2n)],
    }),
    { from: "PartStretch", law: "Clock on screen", to: "Presence" },
    "a later stretch starting after its window's first sign",
  );
  refusedAt(
    yield* factsOf({
      clock: [clockAt(1n, 1n, credit + 1n)],
      latest: [1n],
      stretches: [firstStretch],
      windows: [later(1n)],
    }),
    "Clock_banked",
    "a clock banked past its stretches",
  );
  refusedAt(
    yield* factsOf({ clock: [clockAt(1n, 0n, 0n)], latest: [1n], windows: [later(1n)] }),
    "Clock_from_its_anchor",
    "a first stretch past a window that credits the part",
  );
  refusedInto(
    yield* factsOf({
      clock: [{ banked: 0n, end: reach, n: 0n, part: secondPart, start: began, window: 0n }],
    }),
    { from: "PartClock", law: "Clock on screen", to: "ClockReach" },
    "a clock of a part not started",
  );

  yield* beaconsBetween(sitting, began + 3n * second, began + 7n * second);
  const ranOutReach = began + 6n * second + 1n;
  refusedAt(
    yield* factsAt(clocked, sitting, first, began + 7n * second, {
      clock: [clockAt(1n, 1n, ranOutReach - began - 1n)],
      latest: [1n],
      stretches: [{ ...firstStretch, end: ranOutReach }],
      windows: [later(1n)],
    }),
    "Rolled_below_its_budget",
    "a stretch banked at or past the part's limit",
  );
  const eventEnd = began + 8n * second;
  const eventEnded = yield* at(
    eventEnd,
    movedEndPart(clocked.db, clocked.programs, { ...sitting, by: "event", part: "first" }),
  );
  assert.strictEqual(eventEnded._tag, "accepted", "the first part's end by an expected event");
  refusedAt(
    yield* factsAt(clocked, sitting, first, eventEnd + second, {
      latest: [1n],
      windows: [{ end: eventEnd + 3n * second, n: 1n, start: eventEnd + 2n * second }],
    }),
    "Unclocked_open_part_unseen",
    "a window after an open part's anchor that no clock holds",
  );

  const gap = yield* enteredTimed(PARTS_TEST, "user_ledgerlaw_gap", {}, "part-a");
  const gapStarts = yield* partStartsOf(gap.db, PARTS_TEST);
  const gapFirst = Option.getOrThrow(Option.fromUndefinedOr(gapStarts.get("first")));
  const gapSecond = Option.getOrThrow(Option.fromUndefinedOr(gapStarts.get("second")));
  const gapEnd = gap.began + 6n * second;
  const gapEnded = yield* gap.at(
    gapEnd,
    movedEndPart(gap.db, gap.programs, { ...gap.sitting, by: "candidate", part: "first" }),
  );
  assert.strictEqual(gapEnded._tag, "accepted", "the candidate's end six seconds after the entry");
  refusedAt(
    yield* factsAt(gap, gap.sitting, gapFirst, gapEnd + second, {
      clock: [{ banked: 0n, end: gapEnd + 1n, n: 0n, part: gapSecond, start: gapEnd, window: 1n }],
      latest: [1n],
      windows: [{ end: gapEnd + 1n, n: 1n, start: gap.began + 3n * second }],
    }),
    "Clock_to_its_last_window",
    "a window before an ended part's stop that its clock does not hold",
  );

  const unclocked = yield* enteredTimed(PARTS_TEST, "user_ledgerlaw_unclocked", {}, "part-a");
  const firstEnded = yield* unclocked.at(
    unclocked.began + 2n * second,
    movedEndPart(unclocked.db, unclocked.programs, {
      ...unclocked.sitting,
      by: "event",
      part: "first",
    }),
  );
  assert.strictEqual(firstEnded._tag, "accepted", "the first part's end by an expected event");
  const secondEnded = yield* unclocked.at(
    unclocked.began + 3n * second,
    movedEndPart(unclocked.db, unclocked.programs, {
      ...unclocked.sitting,
      by: "event",
      part: "second",
    }),
  );
  assert.strictEqual(secondEnded._tag, "accepted", "the second part's end by an expected event");
  const unclockedFirst = Option.getOrThrow(
    Option.fromUndefinedOr((yield* partStartsOf(unclocked.db, PARTS_TEST)).get("first")),
  );
  refusedAt(
    yield* factsAt(unclocked, unclocked.sitting, unclockedFirst, unclocked.began + 4n * second, {
      clock: [
        {
          banked: 0n,
          end: unclocked.began + 2n * second + 1n,
          n: 0n,
          start: unclocked.began,
          window: 0n,
        },
      ],
      windows: [{ end: unclocked.began + 2n * second + 5n * tenth, n: 0n, start: unclocked.began }],
    }),
    "Unclocked_ended_part_unseen",
    "a window crediting an ended part with no clock",
  );
  refusedAt(
    yield* factsAt(unclocked, unclocked.sitting, 0n, unclocked.began + 5n * second, {
      latest: [2n],
      windows: [
        {
          end: unclocked.began + 2n * second + tenth + 1n,
          n: 1n,
          start: unclocked.began + 2n * second + tenth,
        },
        {
          end: unclocked.began + 2n * second + 5n * tenth,
          n: 2n,
          start: unclocked.began + 2n * second + 2n * tenth,
        },
      ],
    }),
    "Unclocked_ended_part_unseen",
    "a one-sign window after an ended part's anchor, inside its span, and a window after it crediting it",
  );

  refusedAt(
    yield* factsOf({
      clock: [clockAt(1n, 1n, 1_000_000_000n + credit)],
      latest: [1n],
      stretches: [{ ...firstStretch, before: 1_000_000_000n }],
      windows: [later(1n)],
    }),
    "Stretch_from_nothing",
    "time banked before the first stretch",
  );
  refusedInto(
    yield* factsOf({ latest: [3n], windows: [later(3n)] }),
    { from: "Presence", law: "Windows in turn", to: "Presence" },
    "a window past a gap in the ordinals",
  );
  refusedInto(
    yield* factsOf({ latest: [1n], windows: [{ ...later(1n), priorEnd: reach - 1n }] }),
    { from: "Presence", law: "Windows in turn", to: "Presence" },
    "a window whose record of the one before it is not that window's end",
  );
  refusedInto(
    yield* factsOf({ latest: [9n], sessions: [] }),
    { from: "PresenceLatest", law: "Latest window", to: "Presence" },
    "a latest window that is no window",
  );
  refusedInto(
    yield* Effect.result(
      at(now, clocked.presence.workload.latestCleared.once({ facts: {}, params: sitting })),
    ),
    { from: "Presence", law: "Latest window", to: "PresenceLatest" },
    "a sitting's windows with no latest window",
  );
  const endAt = (window: bigint, ended: bigint) =>
    Effect.result(
      at(
        now,
        clocked.db.workload.endFacts.once({
          facts: {
            insert: {
              EndRead: rowsOf("EndRead", [
                {
                  ...sitting,
                  inputDigest: g.Sha256.ofBytes(new TextEncoder().encode("the end's read")),
                  part: secondPart,
                  readAt: now,
                },
              ]),
              PartEnd: rowsOf("PartEnd", [
                {
                  ...sitting,
                  by: "candidate",
                  k: 0n,
                  part: secondPart,
                  reach: ended,
                  window,
                },
              ]),
              TestMoment: rowsOf("TestMoment", [sitting]),
            },
          },
          params: { child: sitting.child, stage: sitting.stage },
        }),
      ),
    );
  refusedInto(
    yield* endAt(9n, reach),
    { from: "PartEnd", law: "End at a window", to: "Presence" },
    "an end at a window the sitting does not have",
  );
  const entryWindowEnd = began + 6n * second + 1n;
  refusedAt(
    yield* endAt(0n, entryWindowEnd + 1n),
    "End_within_its_window",
    "an end whose presence's reach is past its window's end",
  );
  refusedAt(
    yield* endAt(0n, began),
    "End_within_its_window",
    "an end whose presence's reach is at its window's first sign",
  );

  const cut = yield* enteredTimed(PARTS_TEST, "user_ledgerlaw_cut", {}, "part-a");
  yield* beaconsBetween(cut.sitting, cut.began + second, cut.began + 2n * second + 1n);
  const cutEnd = cut.began + 2n * second + 5n * tenth;
  const cutEnded = yield* cut.at(
    cutEnd,
    movedEndPart(cut.db, cut.programs, { ...cut.sitting, by: "event", part: "first" }),
  );
  assert.strictEqual(cutEnded._tag, "accepted", "the first part's end by an expected event");
  const cutBeacon = yield* cut.at(
    cut.began + 3n * second,
    cut.presence.workload.beaconTest.once({ facts: {}, params: cut.sitting }),
  );
  assert.strictEqual(cutBeacon._tag, "accepted", "a beacon past the end, within the grace");
  const cutFirst = Option.getOrThrow(
    Option.fromUndefinedOr((yield* partStartsOf(cut.db, PARTS_TEST)).get("first")),
  );
  refusedAt(
    yield* factsAt(cut, cut.sitting, cutFirst, cut.began + 4n * second, {
      clock: [
        {
          banked: 0n,
          end: cut.began + 3n * second + 1n,
          n: 0n,
          start: cut.began,
          window: 0n,
        },
      ],
    }),
    "Clock_to_its_cut",
    "an ended part's stretch past its stop, to its window's end",
  );

  const session = yield* enteredTimed(PARTS_TEST, "user_ledgerlaw_session", {}, "part-a");
  const paused = yield* session.at(
    session.began + second,
    session.presence.workload.pauseTest.once({ facts: {}, params: session.sitting }),
  );
  assert.strictEqual(paused._tag, "accepted", "the pause a second in");
  const sessionFirst = Option.getOrThrow(
    Option.fromUndefinedOr((yield* partStartsOf(session.db, PARTS_TEST)).get("first")),
  );
  const pastSuspension = session.began + 15n * tenth;
  refusedAt(
    yield* factsAt(session, session.sitting, sessionFirst, pastSuspension, {
      clock: [{ banked: 0n, end: pastSuspension, n: 0n, start: session.began, window: 0n }],
      windows: [{ end: pastSuspension, k: 0n, n: 0n, start: session.began }],
    }),
    "Window_to_its_suspension",
    "a window past its candidate session's suspension",
  );
  const resumed = yield* session.at(
    session.began + 2n * second,
    session.db.workload.resumeTest.once({
      facts: {},
      params: { ...session.sitting, item: "part-a" },
    }),
  );
  assert.strictEqual(resumed._tag, "accepted", "the resumption a second later");
  const sessionFacts = (rows: ClockRows) =>
    factsAt(session, session.sitting, sessionFirst, session.began + 4n * second, rows);
  refusedAt(
    yield* sessionFacts({
      latest: [2n],
      sessions: [
        { k: 0n, n: 2n },
        { k: 1n, n: 1n },
      ],
      windows: [
        { end: session.began + 6n * second, k: 0n, n: 2n, start: session.began + 5n * second },
      ],
    }),
    "Window_in_its_session_order",
    "a window of an earlier candidate session after one of a later",
  );
  refusedAt(
    yield* sessionFacts({
      windows: [
        {
          end: session.began + 2n * second + 1n,
          k: 1n,
          n: 1n,
          start: session.began + 3n * tenth * 5n,
        },
      ],
    }),
    "Window_from_its_session",
    "a window starting before its candidate session",
  );
  refusedInto(
    yield* sessionFacts({
      sessions: [{ k: 1n, n: 0n }],
    }),
    { from: "PresenceSessionLast", law: "Latest window", to: "Presence" },
    "a session's last window in another session",
  );
  refusedInto(
    yield* sessionFacts({
      latest: [2n],
      sessions: [
        { k: 0n, n: 0n },
        { k: 1n, n: 2n },
      ],
      windows: [
        { end: session.began + 16n * tenth, k: 0n, n: 1n, start: session.began + 15n * tenth },
        { end: session.began + 2n * second + 1n, k: 1n, n: 2n, start: session.began + 2n * second },
      ],
    }),
    { from: "Presence", law: "Latest window", to: "PresenceSessionLast" },
    "a session's last window with a later one of the session after it, the next session's first window naming it",
  );

  const stranger = yield* clockedDb;
  const otherSitting = { child: session.sitting.child, stage: toSittingKey(2n) };
  const otherTaken = yield* stranger.db.workload.takeSitting.once({
    facts: {},
    params: { ...otherSitting, package: PACKAGE, path: UNTIMED_TEST, seed: DECISION },
  });
  assert.strictEqual(otherTaken._tag, "accepted", "a second sitting, never entered");
  refusedInto(
    yield* factsAt(stranger, otherSitting, 0n, session.began + 4n * second, {
      latest: [0n],
      windows: [{ end: session.began + second, n: 0n, start: session.began }],
    }),
    { from: "Presence", law: "Window in its session", to: "TestVisit" },
    "a window of no candidate session, beside its sitting's latest window and its session's last",
  );
});

/**
 * A test of two parts a clock history is taken over, and each timed part's allowance.
 */
type HistoryTest = Readonly<{ allowances: Readonly<Record<string, Allowance>>; path: string }>;

/**
 * The two-part timed test, both parts unlimited.
 */
const timedHistory: HistoryTest = {
  allowances: {
    first: allowanceAt(firstPartSeconds, Option.some({ _tag: "unlimited" })),
    second: allowanceAt(secondPartSeconds, Option.some({ _tag: "unlimited" })),
  },
  path: PARTS_TIMED_TEST,
};

/**
 * Where a clock history is taken: its test, its sitting's key, the instant of its entry and the
 * stretches a part.
 */
type HistoryPlace = Readonly<{
  entry: bigint;
  stage: bigint;
  stretches: number;
  test: HistoryTest;
}>;

/**
 * A sitting of a two-part test whose candidate came back to screen `stretches` times in each part,
 * each a beacon a microsecond past the grace after the one before and a second beacon a second
 * later, the first part ended by the candidate between: a history of `stretches` windows a part
 * from its entry on, `stretches` banked stretches in the first part and one fewer in the second,
 * whose clock starts in the window its first beacon opens (the window before it holds no piece of
 * it, its last sign before the part's start). Every instant is the moved clock's, and every call
 * runs on a session of its own (`onOwnSession`), so the history leaves no backend on the copy.
 *
 * Its windows are counted by its construction: the entry opens the first, each beacon past the
 * grace after the sign before it one more, a beacon within it none, and the first part's end, no
 * sign, none (`#ledger/sitting-programs.ts`), `1 + 2 × stretches` of them; the sitting's windows
 * as the suite reads them (`windowsOf`) are asserted to be that many.
 *
 * @param child - The sitting's child.
 * @param place - Its test, its sitting, its entry and its stretches.
 * @returns The sitting's key, its programs and the instant of its last step.
 */
const clockHistoryOf = (child: string, place: HistoryPlace) =>
  onOwnSession(
    Effect.gen(function* history() {
      const { at, db, presence } = yield* clockedDb;
      const programs = storedProgramsOf(db);
      const sitting = { child, stage: toSittingKey(place.stage) };
      const taken = yield* takeTimedOf(place.test.path, sitting, place.test.allowances);
      assert.strictEqual(taken._tag, "accepted", `${child}: the sitting`);

      let now = place.entry;
      let windows = 1n;
      const entered = yield* at(
        now,
        db.workload.startTest.once({ facts: {}, params: { ...sitting, item: "part-a" } }),
      );
      assert.strictEqual(entered._tag, "accepted", `${child}: the entry`);

      for (const part of ["first", "second"] as const) {
        for (let stretch = 0; stretch < place.stretches; stretch += 1) {
          for (const gap of [presenceGraceMicros + 1n, oneSecond]) {
            now += gap;
            const sent = yield* at(
              now,
              presence.workload.beaconTest.once({ facts: {}, params: sitting }),
            );
            assert.strictEqual(sent._tag, "accepted", `${child}: the beacon at ${String(now)}`);
            windows += gap > presenceGraceMicros ? 1n : 0n;
          }
        }

        if (part === "first") {
          now += 1n;
          const ended = yield* at(
            now,
            movedEndPart(db, programs, { ...sitting, by: "candidate", part: "first" }),
          );
          assert.strictEqual(ended._tag, "accepted", `${child}: the first part's end`);
        }
      }
      const kept = Arr.fromIterable(
        yield* db.workload.windowsOf.once({ facts: {}, params: { child } }),
      ).filter((row) => row.stage === sitting.stage);
      assert.strictEqual(
        BigInt(kept.length),
        windows,
        `${child}: the sitting's windows, one at its entry and one at each beacon past the grace`,
      );

      return { now, programs, sitting } as const;
    }),
  );

/**
 * A sitting of a two-part test entered at `entry`, a beacon a second later and ended by the
 * delivery's event through its last part a second after that: an ended sitting of one window, on
 * a session of its own.
 *
 * @param child - The sitting's child.
 * @param stage - Its key.
 * @param entry - The instant of its entry.
 * @param test - The test and its allowances.
 */
const endedSittingOf = (child: string, stage: bigint, entry: bigint, test: HistoryTest) =>
  onOwnSession(
    Effect.gen(function* ended() {
      const { at, db, presence } = yield* clockedDb;
      const programs = storedProgramsOf(db);
      const sitting = { child, stage: toSittingKey(stage) };
      const taken = yield* takeTimedOf(test.path, sitting, test.allowances);
      assert.strictEqual(taken._tag, "accepted", `${child} ${String(stage)}: the sitting`);
      const entered = yield* at(
        entry,
        db.workload.startTest.once({ facts: {}, params: { ...sitting, item: "part-a" } }),
      );
      assert.strictEqual(entered._tag, "accepted", `${child} ${String(stage)}: the entry`);
      const sent = yield* at(
        entry + oneSecond,
        presence.workload.beaconTest.once({ facts: {}, params: sitting }),
      );
      assert.strictEqual(sent._tag, "accepted", `${child} ${String(stage)}: the beacon`);
      const closed = yield* at(
        entry + 2n * oneSecond,
        movedEndPart(db, programs, { ...sitting, by: "event", part: "second" }),
      );
      assert.strictEqual(closed._tag, "accepted", `${child} ${String(stage)}: the sitting's end`);
    }),
  );

/**
 * The lead of every canonical relation's name (`__canonical_` and its form's digest, grizzle
 * `engine/src/analysis/derived/canonical.ts:42-47`), which the served file's `tables` gives the
 * table storing it (`__stored_…`) and which a plan's target carries (grizzle
 * `adapter/explain/plan.ts:105`): a relation no declaration names, such as the sitting's
 * unsuspended visits and each part's reach that the part clocks' read reads.
 */
const canonicalLead = "__canonical_";

/**
 * Whether a plan node reads its rows' identities through the indexes of the table its nearest
 * ancestor names: a node whose target is one of the table's indexes (a Bitmap Index Scan's), or a
 * bitmap's intersection or union of such nodes (`BitmapAnd`, `BitmapOr`), each of which names no
 * relation.
 *
 * @param plan - A node under a Bitmap Heap Scan.
 * @returns True where every leaf under it reads an index.
 */
const bitmapOfIndexes = (plan: gRuntime.StatementPlan["plan"]): boolean =>
  plan.on.kind === "index" ||
  ((plan.node === "BitmapAnd" || plan.node === "BitmapOr") &&
    plan.children.length > 0 &&
    plan.children.every(bitmapOfIndexes));

/**
 * Whether a plan node whose target is a relation's table reaches the table's rows only at the rows
 * its plan names: a write (`ModifyTable`, an insert, update, delete or merge of the rows its child
 * hands it), a fetch of rows at their identities (`Tid Scan`, at the `ctid`s it is given), or a
 * heap's scan of a bitmap of the table's own indexes (`Bitmap Heap Scan`, {@link bitmapOfIndexes}).
 * Every other node with a table for its target reads the table whole, a `Seq Scan`, a `Sample
 * Scan` or a `Tid Range Scan`, or is one this list does not know, so a node PostgreSQL adds is a
 * whole read until it is read and listed here.
 *
 * @param plan - A node whose target is a relation's table.
 * @returns True where it reads no row its plan does not name.
 */
const readsByIdentity = (plan: gRuntime.StatementPlan["plan"]): boolean =>
  plan.node === "ModifyTable" ||
  plan.node === "Tid Scan" ||
  (plan.node === "Bitmap Heap Scan" &&
    plan.children.length > 0 &&
    plan.children.every(bitmapOfIndexes));

/**
 * How a scan reaches its relation's rows, the one fact the structural budget reads of it
 * ({@link unkeyedScansOf}):
 *
 * - `bound`: a probe of an index at a key, its condition as the plan prints it;
 * - `unseen`: a scan of an index whose condition the plan does not print, which grizzle's explain at
 *   this pin never does ({@link scansOfPlan});
 * - `identity`: a fetch of the rows at the identities the plan hands it (a `Tid Scan`'s `ctid`s);
 * - `none`: a read of the relation's table whole, every row of it.
 */
type ScanKey =
  | Readonly<{ condition: string; kind: "bound" }>
  | Readonly<{ kind: "identity" }>
  | Readonly<{ kind: "none" }>
  | Readonly<{ kind: "unseen" }>;

/**
 * One scan of a statement's plan, as the structural budget reads it: its node type, the relation
 * it reads by the declared name the served file gives it, and its key ({@link ScanKey}). The budget
 * is stated over these alone, so any explain that names each scan's relation and key can feed it:
 * grizzle's at this pin ({@link scansOfPlan}), or one that prints each index condition.
 */
type PlanScan = Readonly<{ key: ScanKey; node: string; relation: string }>;

/**
 * The scans one node of a plan of grizzle's explain makes itself, none of its children's
 * ({@link scansOfPlan}).
 *
 * @param plan - A node.
 * @returns Its own scans: one, or none for a node that reads no relation or only rows its plan
 *   names.
 */
const nodeScansOf = (plan: gRuntime.StatementPlan["plan"]): readonly PlanScan[] => {
  switch (plan.on.kind) {
    case "index": {
      return [{ key: { kind: "unseen" }, node: plan.node, relation: plan.on.relation }];
    }
    case "relation": {
      if (plan.node === "Tid Scan") {
        return [{ key: { kind: "identity" }, node: plan.node, relation: plan.on.relation }];
      }

      return readsByIdentity(plan)
        ? []
        : [{ key: { kind: "none" }, node: plan.node, relation: plan.on.relation }];
    }
    case "function":
    case "none": {
      return [];
    }
  }
};

/**
 * The scans of a plan of grizzle's explain (`gRuntime.StatementPlan`), in the plan's order. A node
 * whose target is an index is a scan of it, its key `unseen`: grizzle's `Plan` keeps no index
 * condition (grizzle `adapter/types/db.ts:296-310`). A node whose target is a relation's table is a
 * scan of it unless it reaches only rows its plan names ({@link readsByIdentity}): a write and a
 * heap's scan of a bitmap read the rows their children hand them, whose own scans are listed, and a
 * `Tid Scan` reads at the rows' identities. Every other such node reads the table whole. Of
 * grizzle's explain, every read target in a plan is a table or an index the served file names, and
 * a plan reading one it does not name is refused (grizzle `adapter/explain/plan.ts:12-23`), so no
 * scan escapes the walk.
 *
 * @param plan - A statement's plan.
 * @returns Its scans.
 */
const scansOfPlan = (plan: gRuntime.StatementPlan["plan"]): readonly PlanScan[] => [
  ...nodeScansOf(plan),
  ...plan.children.flatMap(scansOfPlan),
];

/**
 * The structural budget's rule over a statement's scans: the scans that read their relation with
 * no key, `none` ({@link ScanKey}), each as its node type and its relation. A probe at a key, a
 * fetch at the rows' identities and an index scan whose condition the explain does not print pass:
 * the last is held by grizzle's proof that fixed its plan, until an explain prints the condition.
 *
 * @param scans - A statement's scans.
 * @returns Those it reads whole, in their order.
 */
const unkeyedScansOf = (scans: readonly PlanScan[]): readonly string[] =>
  scans
    .filter(({ key }) => key.kind === "none")
    .map(({ node, relation }) => `${node} of ${relation}`);

/**
 * The scans of a plan of grizzle's explain that read a relation whole ({@link unkeyedScansOf} of
 * {@link scansOfPlan}), every relation alike: an authored one, a stored derived one and a canonical
 * one ({@link canonicalLead}).
 *
 * @param plan - A statement's plan.
 * @returns Its whole reads, in the plan's order.
 */
const wholeReadsOf = (plan: gRuntime.StatementPlan["plan"]): readonly string[] =>
  unkeyedScansOf(scansOfPlan(plan));

/**
 * The relations a plan reads, whole or through an index, by each node's target.
 *
 * @param plan - A statement's plan.
 * @returns The relations its nodes read.
 */
const readRelationsOf = (plan: gRuntime.StatementPlan["plan"]): readonly string[] => [
  ...(plan.on.kind === "relation" || plan.on.kind === "index" ? [plan.on.relation] : []),
  ...plan.children.flatMap(readRelationsOf),
];

/**
 * What a plan node reads, as a plan's shape names it ({@link planShapeOf}): a relation's table, one
 * of its indexes by name, a function, or nothing.
 *
 * @param on - The node's target.
 * @returns Its text, empty for none.
 */
const targetOf = (on: gRuntime.StatementPlan["plan"]["on"]): string => {
  switch (on.kind) {
    case "none": {
      return "";
    }
    case "relation": {
      return ` ${on.relation}`;
    }
    case "index": {
      return ` ${on.relation} by ${on.index.name}`;
    }
    case "function": {
      return ` ${on.function.schema}.${on.function.name}`;
    }
  }
};

/**
 * A plan's shape: each node's type and its target ({@link targetOf}), and its children in
 * PostgreSQL's order, with none of the planner's estimates: the one text two plans share exactly
 * where they read the same tables by the same paths.
 *
 * @param plan - A statement's plan.
 * @returns Its shape.
 */
const planShapeOf = (plan: gRuntime.StatementPlan["plan"]): string =>
  `${plan.node}${targetOf(plan.on)}(${plan.children.map(planShapeOf).join(", ")})`;

/**
 * A sign of presence measured at a history ({@link signTuplesOf}): its name and its tuples
 * (`callTuplesOf`).
 */
type SignTuples = Readonly<{ reads: Reads; sign: string }>;

/**
 * One sign of presence a history is held to ({@link signsOf}): its name, what its refusal names,
 * the instant it is made at and its call over a case's moved Dbs.
 */
type PresenceSign = Readonly<{
  at: bigint;
  call: (clocked: ClockedDb) => Effect.Effect<Readonly<{ _tag: string }>, gRuntime.CallError>;
  sign: string;
  what: string;
}>;

/**
 * The signs of presence made at a history, in order, each after the one before it: the second
 * part's first member presented, a beacon and a save within the grace, each growing the latest
 * window and the open part's clock; a beacon past the grace, which opens a window and rolls the
 * clock, banking its stretch; the candidate's pause; and the resumption, a sign in a new candidate
 * session, which opens a window and rolls the clock again. A sign that moves the latest window runs
 * "Windows in turn"'s probe of the moved window's old record, which asks whether a window still
 * names it as its prior: one descent of `Presence`'s index led by the probe's equalities, `(child,
 * stage, prior, prior_k, prior_end, n)`, never a range of the windows' primary key
 * (`docs/grizzle-findings.md`, "A judge's read that ranges a key column beside its equalities
 * lands on the key", fixed in grizzle `b83d37ac`).
 *
 * @param history - The history, as {@link clockHistoryOf} leaves it.
 * @returns Its signs.
 */
const signsOf = (
  history: Effect.Success<ReturnType<typeof clockHistoryOf>>,
): readonly PresenceSign[] => {
  const { now, programs, sitting } = history;
  const rolled = now + 3n * oneSecond + presenceGraceMicros + 1n;

  return [
    {
      at: now + oneSecond,
      call: (c) => movedPresent(c.db, programs, { ...sitting, item: "part-c" }),
      sign: "present",
      what: "the second part's first member presented",
    },
    {
      at: now + 2n * oneSecond,
      call: (c) => c.presence.workload.beaconTest.once({ facts: {}, params: sitting }),
      sign: "beacon",
      what: "a beacon within the grace",
    },
    {
      at: now + 3n * oneSecond,
      call: (c) =>
        Effect.gen(function* anchored() {
          return yield* c.db.workload.saveTestItem.once({
            facts: {},
            params: {
              ...sitting,
              given: toBrowserReading(now + 3n * oneSecond),
              item: "part-c",
              ...(yield* cellRowsOf(new Map())),
              ...(yield* saveAnchorOf(
                c.db.workload.answerInputs.once({
                  facts: {},
                  params: { child: sitting.child, item: "part-c", stage: sitting.stage },
                }),
              )),
            },
          });
        }),
      sign: "save",
      what: "a save within the grace",
    },
    {
      at: rolled,
      call: (c) => c.presence.workload.beaconTest.once({ facts: {}, params: sitting }),
      sign: "roll",
      what: "a beacon past the grace, rolling the clock",
    },
    {
      at: rolled + oneSecond,
      call: (c) => c.presence.workload.pauseTest.once({ facts: {}, params: sitting }),
      sign: "pause",
      what: "the pause",
    },
    {
      at: rolled + 2n * oneSecond,
      call: (c) =>
        c.db.workload.resumeTest.once({ facts: {}, params: { ...sitting, item: "part-c" } }),
      sign: "resume",
      what: "the resumption",
    },
  ];
};

/**
 * The signs of presence measured at a history ({@link signsOf}), each a whole transaction on a
 * session of its own, its tuples of every table (`callTuplesOf`).
 *
 * @param history - The history, as {@link clockHistoryOf} leaves it.
 * @param file - The copy the history is on.
 * @returns Each sign's name and its tuples, in that order.
 */
const signTuplesOf = (
  history: Effect.Success<ReturnType<typeof clockHistoryOf>>,
  file: ResultFile,
) =>
  Effect.forEach(signsOf(history), ({ at, call, sign, what }) =>
    Effect.map(
      callTuplesOf(
        file,
        onOwnSession(
          Effect.gen(function* measured() {
            const clocked = yield* clockedDb;
            const outcome = yield* clocked.at(at, call(clocked));
            assert.strictEqual(outcome._tag, "accepted", `${history.sitting.child}: ${what}`);
          }),
        ),
      ),
      (reads): SignTuples => ({ reads, sign }),
    ),
  );

/**
 * Where a Db's explaining member calls append their plans ({@link explainingOf}).
 */
type PlanSink = Ref.Ref<readonly gRuntime.StatementPlan[]>;

/**
 * Whether an explain's answer is its statements' plans, as grizzle's `explain` answers them: a list
 * of a statement's name beside its plan's root.
 *
 * @param value - What an explain answered.
 * @returns True for a list of statement plans.
 */
const isStatementPlans = (value: unknown): value is readonly gRuntime.StatementPlan[] =>
  Array.isArray(value) &&
  value.every(
    (each: unknown) =>
      typeof each === "object" &&
      each !== null &&
      typeof Reflect.get(each, "statement") === "string" &&
      typeof Reflect.get(each, "plan") === "object",
  );

/**
 * A served member's handle whose `once` explains its call first: grizzle's explain of the same
 * input, every statement that once sends planned by PostgreSQL under the member's own plan advice
 * in a transaction rolled back (a ChangeSet's write statements and its read-backs, a read's one
 * statement; grizzle `adapter/served/explain.ts`), its plans appended to `plans`, then the call
 * itself. Every other member of the handle is the handle's own. The proxy's target is a copy of
 * the handle, so a frozen handle's properties bind none of what the proxy answers.
 *
 * @param member - A member's handle, as a Db's `workload` holds it.
 * @param plans - Where its plans go.
 * @returns The handle, explaining each call it makes.
 */
const explainedMemberOf = (member: object, plans: PlanSink): object =>
  new Proxy(
    { ...member },
    {
      get: (_copy, property): unknown => {
        const own: unknown = Reflect.get(member, property);
        const explain: unknown = Reflect.get(member, "explain");

        if (property !== "once" || typeof own !== "function" || typeof explain !== "function") {
          return own;
        }

        return (input: unknown) => {
          const explained: unknown = Reflect.apply(explain, member, [input]);
          const called: unknown = Reflect.apply(own, member, [input]);

          return Effect.isEffect(explained) && Effect.isEffect(called)
            ? Effect.andThen(
                Effect.flatMap(explained, (planned) =>
                  isStatementPlans(planned)
                    ? Ref.update(plans, (all) => [...all, ...planned])
                    : Effect.die("a member's explain answers its statements' plans"),
                ),
                called,
              )
            : Effect.die("a member's explain and once each answer an Effect");
        };
      },
    },
  );

/**
 * A case's moved Db whose every member call explains itself before it runs
 * ({@link explainedMemberOf}): each member its `workload` holds, so whatever a call reaches
 * through the Db, a read before its write among them, is planned, and no statement of it escapes
 * `plans`. The proxy's target is a copy of the Db, as {@link explainedMemberOf}'s is.
 *
 * @param db - A case's moved Db.
 * @param plans - Where the plans go.
 * @returns The Db, explaining every call made through it.
 */
const explainingOf = <D extends object>(db: D, plans: PlanSink): D =>
  new Proxy(
    { ...db },
    {
      get: (_copy, property): unknown => {
        const own: unknown = Reflect.get(db, property);

        return property === "workload" && typeof own === "object" && own !== null
          ? new Proxy(
              { ...own },
              {
                get: (_members, name): unknown => {
                  const member: unknown = Reflect.get(own, name);

                  return typeof member === "object" && member !== null
                    ? explainedMemberOf(member, plans)
                    : member;
                },
              },
            )
          : own;
      },
    },
  );

/**
 * A sign of presence explained at a history ({@link signPlansOf}): its name and the plans of every
 * statement its member calls send, in the order it sends them.
 */
type SignPlans = Readonly<{ plans: readonly gRuntime.StatementPlan[]; sign: string }>;

/**
 * The signs of presence made at a history ({@link signsOf}), each on a session of its own over
 * Dbs that explain every member call before it runs ({@link explainingOf}): each sign's plans, as
 * grizzle's explain plans them under the advice the call is served under, at the instant the call
 * states, over the history the signs before it left.
 *
 * @param history - The history, as {@link clockHistoryOf} leaves it.
 * @returns Each sign's name and its plans, in that order.
 */
const signPlansOf = (history: Effect.Success<ReturnType<typeof clockHistoryOf>>) =>
  Effect.forEach(signsOf(history), ({ at, call, sign, what }) =>
    onOwnSession(
      Effect.gen(function* explained() {
        const plans: PlanSink = yield* Ref.make<readonly gRuntime.StatementPlan[]>([]);
        const clocked = yield* clockedDb;
        const outcome = yield* clocked.at(
          at,
          call({
            at: clocked.at,
            db: explainingOf(clocked.db, plans),
            presence: explainingOf(clocked.presence, plans),
          }),
        );
        assert.strictEqual(outcome._tag, "accepted", `${history.sitting.child}: ${what}`);

        return { plans: yield* Ref.get(plans), sign } satisfies SignPlans;
      }),
    ),
  );

/**
 * Asserts the structural budget of the signs at a history beside the first's
 * ({@link holdClockBudget}): each sign planned some statement, reads no relation whole in any of
 * them ({@link wholeReadsOf}), and sends the same statements by the same plans as at the first.
 *
 * @param held - The signs' plans at the first history and at this one, and the histories as the
 *   messages name them.
 */
const assertSignsProbed = ({
  at,
  first,
  history,
  signs,
}: Readonly<{
  at: readonly SignPlans[];
  first: string;
  history: string;
  signs: readonly SignPlans[];
}>) => {
  assert.deepStrictEqual(
    at.map(({ sign }) => sign),
    signs.map(({ sign }) => sign),
    `the signs explained ${history} are the signs explained ${first}`,
  );

  for (const [bound, held] of Arr.zip(signs, at)) {
    assert.isAbove(held.plans.length, 0, `the ${held.sign}'s explain plans its statements`);
    assert.deepStrictEqual(
      held.plans.flatMap(({ plan, statement }) =>
        wholeReadsOf(plan).map((read) => `${statement}: ${read}`),
      ),
      [],
      `the ${held.sign} reads every relation through its indexes or at the rows its plan names ${history}`,
    );
    assert.deepStrictEqual(
      held.plans.map(({ plan, statement }) => [statement, planShapeOf(plan)]),
      bound.plans.map(({ plan, statement }) => [statement, planShapeOf(plan)]),
      `the ${held.sign} sends the same statements by the same plans ${history} as ${first}`,
    );
  }
};

/**
 * A call's reads at a longer history beside its reads at the first ({@link Reads}), each count
 * PostgreSQL's own and the bound the call's own count at the first history: no more tuples of the
 * tables `rest` counts, no more entries of the windows' primary key, no more probes of the rule
 * judge's log and no more versions written of it.
 */
type Held = Readonly<{
  at: Reads;
  bound: Reads;
  call: string;
  first: string;
  history: string;
}>;

/**
 * Asserts a call's reads held at a longer history ({@link Held}).
 *
 * @param held - The call, as the messages name it, its reads at either history, and the histories
 *   as the messages name them.
 */
const assertHeld = ({ at, bound, call, first, history }: Held) => {
  assert.isAtMost(
    Number(at.rest),
    Number(bound.rest),
    `${call} reads ${String(at.rest)} tuples of every table but the windows' key and the judge's log ${history}, ${String(bound.rest)} ${first}`,
  );
  assert.isAtMost(
    Number(at.windows),
    Number(bound.windows),
    `${call} reads ${String(at.windows)} entries of the windows' key ${history}, ${String(bound.windows)} ${first}`,
  );
  assert.isAtMost(
    Number(at.log.probes),
    Number(bound.log.probes),
    `${call} probes the rule judge's log ${String(at.log.probes)} times ${history}, ${String(bound.log.probes)} ${first}`,
  );
  assert.isAtMost(
    Number(at.log.versions),
    Number(bound.log.versions),
    `${call} writes ${String(at.log.versions)} versions of the rule judge's log ${history}, ${String(bound.log.versions)} ${first}`,
  );
};

/**
 * The part clock's budget, on a copy of the result database of its own (`clock_budget`), every call
 * of it on a session of its own. The bound, from first principles: a sign of presence names one
 * child's one sitting, so every row it reads is found by a key it binds, one B-tree descent at that
 * key, O(log n) pages, whatever the sitting's history, however many other children and the child's
 * earlier sittings; nothing it reads grows with any of them. The budget is that bound as a property
 * of the plans, not a count: every grizzle statement runs under the plan its proof fixed, carried
 * as plan advice PostgreSQL 19's `pg_plan_advice` enforces (grizzle `docs/operations.md:21-23`), so
 * a plan that reads by key at one history reads by key at every history. A count of the tuples a
 * call reads is no such property: PostgreSQL's cumulative counts move by one to three with the room
 * a page holds for an update in place, with the primitive scans of an array or skip scan and with
 * the visibility map, both ways at one history (`docs/grizzle-findings.md`, "An explain reaches
 * neither a write's COMMIT nor an index's condition"), so a comparison of them across histories is
 * not invariant, and no number fixes it.
 *
 * - The signs of presence ({@link signsOf}: a presentation, a beacon and a save that grow the latest
 *   window, a beacon that opens one and rolls the clock, a pause and a resumption), each member
 *   call of each explained before it runs ({@link signPlansOf}), at a history of two stretches a
 *   part, about five windows, made before any other history exists, then at fifty stretches a part,
 *   about a hundred windows, beside twelve other children's sittings, and at two stretches a part
 *   for a child with twenty earlier ended sittings: at each, every statement each sign sends reads
 *   every relation, authored, stored and canonical alike, through its indexes or at the rows its
 *   plan names, never whole ({@link wholeReadsOf}), and sends the same statements by the same plans
 *   as at the first ({@link assertSignsProbed}). Two stretches, not one: the open part's clock then
 *   stands past its first stretch at every history ({@link clockHistoryOf}), so a banked stretch's
 *   statements are planned on both sides of each comparison.
 * - A sitting's part clocks read as every application reads them (`partClockOf`) and a sign's reads
 *   (`signOf`), each by the sitting's child and stage as parameters, as the statements an
 *   application runs take them, scan no more rows at fifty stretches a part than at two: the rows
 *   each scan of the served generic plan returned and dropped, of visible rows alone
 *   (`scannedRowsOf`), which no page's room moves.
 * - The part clocks' read reads some canonical relation and none whole at fifty stretches a part
 *   ({@link wholeReadsOf}), by grizzle's explain of it.
 *
 * What grizzle's explain reaches is the flight: the statements a call sends and their read-backs,
 * planned and never run, in a transaction rolled back (grizzle `adapter/served/explain.ts:262-330`
 * explainChange), so no trigger fires and no COMMIT runs. A write's law checks and stored upkeep
 * at its COMMIT (the judge's blocks, "Windows in turn"'s probe among them, the clock guards'
 * probes of their heads, the stored relations' upkeep) are out of its reach, and a plan it gives
 * names each node's type and target and drops its index condition (grizzle
 * `adapter/types/db.ts:296-304` Plan, `adapter/explain/plan.ts:25-35`), so a full scan of an
 * index reads as a keyed probe of it here. The clock guards' advice is held off the copy's catalog
 * ({@link holdHeadAdvice}); the rest waits on grizzle's explain of a whole transaction
 * (`docs/grizzle-findings.md`, "An explain reaches neither a write's COMMIT nor an index's
 * condition").
 */
const holdClockBudget = Effect.gen(function* clockBudget() {
  const atTwo = (stage: bigint, entry: bigint): HistoryPlace => ({
    entry,
    stage,
    stretches: 2,
    test: timedHistory,
  });
  const small = yield* clockHistoryOf("user_ledgerbudget_small", atTwo(1n, clockStart + oneSecond));
  const smallPlans = yield* signPlansOf(small);
  const first = "at five windows with no other history";
  assertSignsProbed({ at: smallPlans, first, history: first, signs: smallPlans });

  for (let other = 0; other < 12; other += 1) {
    yield* clockHistoryOf(`user_ledgerbudget_other${String(other)}`, {
      ...atTwo(1n, clockStart + oneSecond),
      stretches: 3,
    });
  }
  const large = yield* clockHistoryOf("user_ledgerbudget_large", {
    ...atTwo(1n, clockStart + oneSecond),
    stretches: 50,
  });
  const earlier = 20;
  for (let stage = 1; stage <= earlier; stage += 1) {
    yield* endedSittingOf(
      "user_ledgerbudget_many",
      BigInt(stage),
      clockStart + BigInt(stage) * 10n * oneSecond,
      timedHistory,
    );
  }
  const many = yield* clockHistoryOf(
    "user_ledgerbudget_many",
    atTwo(BigInt(earlier + 1), clockStart + BigInt(earlier + 2) * 10n * oneSecond),
  );
  const largePlans = yield* signPlansOf(large);
  const manyPlans = yield* signPlansOf(many);
  assertSignsProbed({
    at: largePlans,
    first,
    history: "at about a hundred windows beside twelve other children",
    signs: smallPlans,
  });
  assertSignsProbed({
    at: manyPlans,
    first,
    history: `for a child with ${String(earlier)} earlier sittings`,
    signs: smallPlans,
  });

  const sittingParams = (history: typeof small) => [
    history.sitting.child,
    String(history.sitting.stage),
  ];
  const smallRows = yield* scannedRowsOf("clock_budget", "partClocksOf", sittingParams(small));
  const largeRows = yield* scannedRowsOf("clock_budget", "partClocksOf", sittingParams(large));
  assert.isAtMost(
    largeRows,
    smallRows,
    `the part clocks' rows: ${String(largeRows)} at fifty stretches a part, ${String(smallRows)} at two`,
  );

  const smallSign = yield* scannedRowsOf("clock_budget", "signOf", sittingParams(small));
  const largeSign = yield* scannedRowsOf("clock_budget", "signOf", sittingParams(large));
  assert.isAtMost(
    largeSign,
    smallSign,
    `a sign of presence's reads, a beacon's and a save's alike: ${String(largeSign)} rows at about a hundred windows, ${String(smallSign)} at five`,
  );

  const largeClocks = yield* onOwnSession(
    Effect.gen(function* explained() {
      const { db } = yield* clockedDb;

      return yield* db.workload.partClocksOf.explain({ facts: {}, params: large.sitting });
    }),
  );
  assert.isTrue(
    largeClocks.some((plan) =>
      readRelationsOf(plan.plan).some((relation) => relation.startsWith(canonicalLead)),
    ),
    "the part clocks' read reads some canonical relation, by its plan",
  );
  assert.deepStrictEqual(
    largeClocks.flatMap((plan) => wholeReadsOf(plan.plan)),
    [],
    "the part clocks' read reads no relation whole at fifty stretches a part",
  );
});

/**
 * The two-part test with min-times ({@link PARTS_MIN_TEST}), its first part unlimited, so a
 * history of two stretches or more a part meets each part's minimum.
 */
const minimumHistory: HistoryTest = {
  allowances: { first: allowanceAt(2, Option.some({ _tag: "unlimited" })) },
  path: PARTS_MIN_TEST,
};

/**
 * The end write's budget on a test with min-times ({@link minimumHistory}), on the budget's copy
 * ({@link holdClockBudget}'s): the candidate's end through the last part, its clocked read, its
 * grade and its COMMIT's laws among them, "Ended past its minimum" over each part's clock and
 * minimum (`MinimumEnd`, `PartMinimum`, each a stored table kept by key), on a session of its own,
 * reads no more tuples of the database's tables at about a hundred windows, nor for a child with
 * twenty earlier ended sittings of the min-time test, each with its own minimums, than at five
 * windows (`callTuplesOf`), so the minimum's law reads each part by key, never the sitting's
 * windows nor the child's other sittings and their minimums. The five-window history is the first
 * of the min-time test on the copy, measured before the others, after the clock budget's histories
 * of the timed test, which both sides of each comparison see alike. PostgreSQL's own count, the
 * bound the call's own count at the five-window history. Every table's tuples are counted ({@link
 * Reads}), a clock's head's among them, and compared ({@link assertHeld}): an end is no sign
 * (`#ledger/sitting-programs.ts`), so it moves no window and runs no probe of "Windows in turn",
 * and it reads no more entries of the windows' primary key at a hundred windows than at five, nor
 * for the child with earlier sittings.
 */
const holdMinimumBudget = Effect.gen(function* minimumBudget() {
  const endOf = (history: Effect.Success<ReturnType<typeof clockHistoryOf>>) =>
    callTuplesOf(
      "clock_budget",
      onOwnSession(
        Effect.gen(function* ended() {
          const { at, db } = yield* clockedDb;
          const outcome = yield* at(
            history.now + oneSecond,
            movedEndPart(db, history.programs, {
              ...history.sitting,
              by: "candidate",
              part: "second",
            }),
          );
          assert.strictEqual(
            outcome._tag,
            "accepted",
            `${history.sitting.child}: the candidate's end through the last part, each minimum met`,
          );
        }),
      ),
    );
  const place = (stage: bigint, entry: bigint, stretches: number): HistoryPlace => ({
    entry,
    stage,
    stretches,
    test: minimumHistory,
  });
  const small = yield* endOf(
    yield* clockHistoryOf("user_ledgerminbudget_small", place(1n, clockStart + oneSecond, 2)),
  );
  const large = yield* endOf(
    yield* clockHistoryOf("user_ledgerminbudget_large", place(1n, clockStart + oneSecond, 50)),
  );
  const earlier = 20;
  for (let stage = 1; stage <= earlier; stage += 1) {
    yield* endedSittingOf(
      "user_ledgerminbudget_many",
      BigInt(stage),
      clockStart + BigInt(stage) * 10n * oneSecond,
      minimumHistory,
    );
  }
  const many = yield* endOf(
    yield* clockHistoryOf(
      "user_ledgerminbudget_many",
      place(BigInt(earlier + 1), clockStart + BigInt(earlier + 2) * 10n * oneSecond, 2),
    ),
  );
  assertHeld({
    at: large,
    bound: small,
    call: "the end write on a test with min-times, its whole transaction,",
    first: "at five",
    history: "at about a hundred windows",
  });
  assertHeld({
    at: many,
    bound: small,
    call: "the end write on a test with min-times, its whole transaction,",
    first: "for a child with no other sitting",
    history: `for a child with ${String(earlier)} earlier sittings`,
  });
});

/**
 * The windows' primary key at a longer history (`docs/grizzle-findings.md`, "A judge's read that
 * ranges a key column beside its equalities lands on the key", fixed in grizzle `b83d37ac`), on a
 * copy of the result database of its own (`windows_turn`), every call on a session of its own.
 * "Windows in turn" (`#ledger/sittings.ts`) selects a window's record of the one before it by
 * `n > 0`, and a sign that moves the latest window probes whether any window names the moved
 * window's old record as its prior: one descent of `Presence`'s index led by the probe's
 * equalities, `(child, stage, prior, prior_k, prior_end, n)`, where grizzle served it by the
 * windows' primary key `(child, stage, n)` until that fix, ranging `n` past the sitting's
 * equalities and reading every window of the sitting after the first. The signs of presence
 * ({@link signTuplesOf}) are measured at a history of two stretches a part, five windows, then at
 * one of fifty, a hundred and one, each its own child's sitting, and each sign reads as many
 * entries of the windows' primary key at either: no read of it, nor any walk of `Presence` by it,
 * grows with the sitting's windows. PostgreSQL's own counts, of copies each vacuumed before the
 * call (`callTuplesOf`), and equal by the room the histories' pages hold: a sign's update of a
 * window lands in place (HOT) while its page holds room for the new version, adding no entry of
 * the key, and off it otherwise, adding one that a later scan in the call reads
 * (`#ledger/test/scanned-rows.ts` Reads, `windows`). That room is the same at every run of these
 * histories, so the comparison is deterministic, and a change of `Presence`'s row width or of its
 * indexes moves it, so such a change measures it again.
 */
const holdWindowsTurn = Effect.gen(function* windowsTurn() {
  const place = (stretches: number): HistoryPlace => ({
    entry: clockStart + oneSecond,
    stage: 1n,
    stretches,
    test: timedHistory,
  });
  const short = yield* signTuplesOf(
    yield* clockHistoryOf("user_ledgerturn_short", place(2)),
    "windows_turn",
  );
  const long = yield* signTuplesOf(
    yield* clockHistoryOf("user_ledgerturn_long", place(50)),
    "windows_turn",
  );
  assert.deepStrictEqual(
    long.map(({ reads, sign }) => [sign, reads.windows]),
    short.map(({ reads, sign }) => [sign, reads.windows]),
    "each sign reads as many entries of the windows' primary key at a hundred and one windows as at five",
  );
});

/**
 * Each clock's guard's advice (`docs/grizzle-findings.md`, "A clocked relation's guard probes its
 * head unadvised", fixed in grizzle `672526a2`), on the part clock's budget's copy
 * (`clock_budget`) once its budgets are measured. It reads the catalog alone and writes nothing,
 * so it takes no copy of its own. Every write of a clocked relation runs its clock's guard, which
 * probes the clock's head at each key and instant its rows hold; unadvised, PostgreSQL would pick
 * that probe's scan by the head's statistics, the head's key while the head holds a few rows and
 * a sequential scan of it, reading every learner's row before the written one's, once its
 * statistics count more. What each guard is installed to run is read off the copy's catalog
 * (`#ledger/test/scanned-rows.ts` clockGuardsOf), and no plan: fourteen guards read a head, the
 * guard of each of the seven clocked relations' inserts and the guard of each one's moves (an
 * update of its clock or its key, which no login here is granted but which 672526a2 advises alike),
 * and each guard's advice names one of the head's indexes, which no statistics, no load and no
 * history move. An index is named by its whole schema-qualified name as one of the advice's tokens,
 * its words apart from its parentheses, never as a part of a longer name. So a head's reads follow
 * the call alone, as every other advised read's do, and the budgets count them
 * (`#ledger/test/scanned-rows.ts` Reads, `rest`).
 */
const holdHeadAdvice = Effect.gen(function* headAdvice() {
  const guards = yield* clockGuardsOf("clock_budget");
  const tokensOf = (advice: string) =>
    advice
      .replaceAll("(", " ")
      .replaceAll(")", " ")
      .split(" ")
      .filter((token) => token.length > 0);
  const unadvised = guards.filter(
    ({ advice, indexes }) => !indexes.some((index) => tokensOf(advice).includes(index)),
  );
  const clockedOf = (kind: "insert" | "move") =>
    guards.filter((guard) => guard.kind === kind).map(({ clocked }) => clocked);
  assert.strictEqual(
    guards.length,
    14,
    "fourteen clock guards on the copy read a clock's head, an insert guard and a move guard of each of the seven clocked relations",
  );
  assertThat(
    clockedOf("move"),
    multisetOf(clockedOf("insert")),
    "each clocked relation has both its guards on the copy, its insert's and its move's",
  );
  assert.strictEqual(
    new Set(clockedOf("insert")).size,
    7,
    "seven clocked relations, each guarded once a kind",
  );
  assert.deepStrictEqual(
    unadvised.map(({ advice, guard, head }) => `${guard} of ${head} under '${advice}'`),
    [],
    "every clock guard reading a head, insert's and move's, is advised to one of the head's indexes",
  );
});

/**
 * The UTC day a microsecond of the database's clock falls in, as its date's ISO 8601 text, the
 * value a `date` reads as.
 *
 * @param micros - The microsecond, since the Unix epoch.
 */
const utcDayOf = (micros: bigint) =>
  new Date(Number((micros / dayMicros) * 86_400_000n)).toISOString().slice(0, 10);

/**
 * A window's credit from `at` on, by UTC day: from its first beacon to its last, each day's part.
 *
 * @param windows - The sitting's windows.
 * @param at - The presentation on screen throughout, from its instant.
 */
const creditByDayOf = (windows: readonly Window[], at: bigint) => {
  const days = new Map<string, bigint>();
  for (const [start, end] of windows) {
    let from = start < at ? at : start;
    const to = end - 1n;
    while (from < to) {
      const dayEnd = (from / dayMicros + 1n) * dayMicros;
      const part = (to < dayEnd ? to : dayEnd) - from;
      const day = utcDayOf(from);
      days.set(day, (days.get(day) ?? 0n) + part);
      from = dayEnd;
    }
  }

  return days;
};

/**
 * A presence-window case's move with the instant it is made, in microseconds after the sitting's
 * entry, and the kind of outcome its program gives.
 */
type WindowMove = Readonly<{
  after: bigint;
  move: WindowMoveKind;
  outcome: "accepted" | "unchanged";
}>;

/**
 * What a presence-window case's moves give and its reads must say after them, every instant in
 * microseconds after the sitting's entry: each move's outcome; the windows; the present time of
 * each question visit with any, by the visit's instant; and the last beacon.
 */
type WindowExpected = Readonly<{
  credits: readonly (readonly [visit: bigint, micros: bigint])[];
  last: bigint;
  moves: readonly WindowMove[];
  windows: readonly Window[];
}>;

/**
 * The presence-window table, a serial reference stated apart from the programs, by the owner's
 * presence design (2026-11-23) and PresentTime's statement in `#ledger/delivery.ts`:
 *
 * - Every move is accepted but a beacon of a suspended sitting, which finds no open candidate
 *   session, so it writes nothing and reads back `unchanged`.
 * - Every sign of presence puts a window: the entry, an open session's beacon, a pause's among them,
 *   and a resumption (a presentation, the ruling of 2026-12-01 that a presentation and a save are
 *   presence as a beacon is). The windows are {@link windowsOfSigns}'s: a run of one candidate
 *   session whose gaps are each within the grace one window, `[first, last + 1 µs)`, and a
 *   resumption a window of its own however soon it follows the pause.
 * - A question visit is a presentation, the entry's and each resumption's, its span running to the
 *   sitting's next moment (a pause, a suspension or a resumption; a beacon is none) or, for the one
 *   on screen at the sitting's latest moment, unended. A visit is credited each window's part from
 *   its first beacon to its last that lies in its span, so a suspension's time and a closed tab's
 *   after the last beacon are credited to nothing, and a visit credited nothing has no row.
 * - The last beacon is the latest sign a window holds.
 *
 * @param c - The case.
 */
const windowExpectedOf = (c: WindowCase): WindowExpected => {
  const moves: WindowMove[] = [];
  for (const [step, { gap, move }] of c.steps.entries()) {
    moves.push({
      after: (moves.at(-1)?.after ?? 0n) + BigInt(gap),
      move,
      outcome: move === "beacon" && !openAfter(c.steps.slice(0, step)) ? "unchanged" : "accepted",
    });
  }

  const signs: Sign[] = [{ at: 0n, session: 0 }];
  let session = 0;
  for (const { after, move, outcome } of moves) {
    if (move === "resume") {
      session += 1;
    }

    if (move !== "suspend" && outcome === "accepted") {
      signs.push({ at: after, session });
    }
  }

  const windows = windowsOfSigns(signs);
  const moments = [0n, ...moves.filter(({ move }) => move !== "beacon").map(({ after }) => after)];
  const visits = [0n, ...moves.filter(({ move }) => move === "resume").map(({ after }) => after)];
  const credits = visits.flatMap((visit) => {
    const next = Option.fromUndefinedOr(moments.find((moment) => moment > visit));
    const micros = sumOf(
      windows.map(([start, end]) => {
        const from = start > visit ? start : visit;
        const to = Option.match(next, {
          onNone: () => end - 1n,
          onSome: (moment) => (end - 1n < moment ? end - 1n : moment),
        });

        return from < to ? to - from : 0n;
      }),
    );

    return micros > 0n ? [[visit, micros] as const] : [];
  });

  return {
    credits,
    last: Option.getOrThrow(Arr.last(signs)).at,
    moves,
    windows,
  };
};

/**
 * The situations the presence-window space must reach.
 */
const windowSituations = [
  "a window grown within the grace",
  "a gap of exactly the grace joins",
  "a gap past the grace opens a window",
  "a window at a taken ordinal or over the one before it refused",
  "a resumption within the grace opens a window of its own",
  "a closed tab's tail credited to nothing",
  "a beacon of a suspended sitting writes nothing",
] as const;

type WindowSituation = (typeof windowSituations)[number];

/**
 * Whether a pause is followed by its resumption within the grace, the resumption a window of its
 * own: the suspended time between them credited to nothing.
 *
 * @param want - What a case's table expects.
 * @param at - The pause's place among its moves.
 */
const resumedWithinGrace = (want: WindowExpected, at: number) => {
  const paused = Option.getOrThrow(Arr.get(want.moves, at)).after;
  const resumed = Arr.findFirst(want.moves.slice(at + 1), ({ move }) => move !== "beacon");

  return Option.exists(
    resumed,
    ({ after, move }) =>
      move === "resume" &&
      after - paused <= grace &&
      want.windows.some(([start]) => start === after),
  );
};

/**
 * The situations a presence-window case reaches, read off what its table expects.
 *
 * @param want - What the case's table expects.
 */
const windowSituationsOf = (want: WindowExpected): readonly WindowSituation[] => {
  const beacons = want.moves
    .filter(
      ({ move, outcome }) => (move === "beacon" || move === "pause") && outcome === "accepted",
    )
    .map(({ after }) => after);
  const gaps = Arr.zip(beacons, beacons.slice(1)).map(([earlier, later]) => later - earlier);

  return [
    "a window at a taken ordinal or over the one before it refused",
    ...(gaps.some((gap) => gap < grace) ? ["a window grown within the grace" as const] : []),
    ...(gaps.some((gap) => gap === grace) ? ["a gap of exactly the grace joins" as const] : []),
    ...(want.windows.length > 1 ? ["a gap past the grace opens a window" as const] : []),
    ...(want.moves.some(({ move }, at) => move === "pause" && resumedWithinGrace(want, at))
      ? ["a resumption within the grace opens a window of its own" as const]
      : []),
    ...(want.moves.some(({ move }) => move === "suspend")
      ? ["a closed tab's tail credited to nothing" as const]
      : []),
    ...(want.moves.some(({ outcome }) => outcome === "unchanged")
      ? ["a beacon of a suspended sitting writes nothing" as const]
      : []),
  ];
};

/**
 * One presence-window case, held to {@link windowExpectedOf}: its moves, each at the instant the
 * table states and with the outcome it states, then its reads; then a window written as host rows
 * at its first window's ordinal, in that window's session and from its start, refused by
 * Presence's key, and one at the ordinal after its latest, in the latest's session and over it,
 * refused by "Windows in turn" (Window_after_window), since a sitting's windows run in order and no
 * two overlap.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdWindow = (c: WindowCase, child: string, note: (situation: WindowSituation) => void) =>
  Effect.gen(function* hold() {
    const want = windowExpectedOf(c);
    for (const situation of windowSituationsOf(want)) {
      note(situation);
    }

    const { at, began, db, presence, sitting } = yield* enteredSitting(c.name, child);
    for (const { after, move, outcome } of want.moves) {
      const moved = yield* at(began + after, windowMoveOf(db, presence, sitting, move));
      assert.strictEqual(moved, outcome, `${c.name}: the ${move} at ${String(after)}`);
    }

    assert.deepStrictEqual<unknown>(
      yield* presenceReadsOf(db, child),
      {
        credits: new Map(want.credits.map(([visit, micros]) => [began + visit, micros])),
        last: began + want.last,
        windows: want.windows.map(([start, end]) => [began + start, began + end]),
      },
      `${c.name}: the windows, each visit's present time and the last beacon`,
    );

    const stored = Arr.fromIterable(
      yield* db.workload.windowsOf.once({ facts: {}, params: { child: sitting.child } }),
    );
    const first = Option.getOrThrow(Arr.findFirst(stored, (row) => row.n === 0n));
    const latest = stored.reduce((was, row) => (row.n > was.n ? row : was), first);
    const windowAt = (
      of: (typeof stored)[number],
      [start, end]: Window,
      n: bigint,
      priorEnd: bigint,
    ) =>
      Effect.result(
        presence.workload.windowFacts.once({
          facts: {
            insert: {
              Presence: rowsOf("Presence", [
                {
                  ...sitting,
                  began: of.began,
                  during: { end: began + end, start: began + start },
                  k: of.k,
                  n,
                  priorEnd,
                  priorK: of.k,
                },
              ]),
            },
          },
          params: {},
        }),
      );
    const [start, end] = Option.getOrThrow(Arr.head(want.windows));
    const taken = yield* windowAt(first, [start, end + 1n], 0n, began + start);
    assert.isTrue(
      Result.isFailure(taken) &&
        taken.failure._tag === "refused" &&
        refusedLawsOf(taken.failure.refused).some(
          (refusal) => refusal.law.kind === "primaryKey" && refusal.law.relation === "Presence",
        ),
      `${c.name}: a window at its first's ordinal refused by Presence's key, got ${Formatter.format(taken)}`,
    );

    const [latestStart, latestEnd] = Option.getOrThrow(Arr.last(want.windows));
    const over = yield* windowAt(
      latest,
      [latestStart, latestEnd + 1n],
      BigInt(want.windows.length),
      latest.to,
    );
    assert.isTrue(
      Result.isFailure(over) &&
        over.failure._tag === "refused" &&
        refusedLawsOf(over.failure.refused).some(
          ({ law }) => law.kind === "check" && law.name === "Window_after_window",
        ),
      `${c.name}: a window over its latest, at the next ordinal, refused by Window_after_window, got ${Formatter.format(over)}`,
    );
  });

/**
 * A run of a sitting's beacons: the gaps in microseconds between its consecutive beacons by time,
 * the order they are sent in (each the place of a beacon by time), and whether they straddle a UTC
 * midnight.
 */
type BeaconRun = Readonly<{ gaps: readonly number[]; midnight: boolean; order: readonly number[] }>;

/**
 * A gap between two beacons: within the grace, the grace exactly, a microsecond past it, or far
 * past it.
 */
const gapOf: Gen<number> = oneOf([
  int(0, Number(grace) - 1),
  constant(Number(grace)),
  constant(Number(grace) + 1),
  int(Number(grace) + 1, 60_000_000),
]);

/**
 * A decision's seed, as an application draws one: a version 4 UUID in its canonical lowercase text,
 * which the take hands the database (`takenHeading`'s `seed`).
 */
const decisionSeed: Gen<`${string}-${string}-${string}-${string}-${string}`> = (source) => {
  const digits = array(int(0, 15), { max: 30, min: 30 })(source).map((d) => d.toString(16));
  const variant = int(8, 11)(source).toString(16);
  const hex = [
    ...digits.slice(0, 12),
    "4",
    ...digits.slice(12, 15),
    variant,
    ...digits.slice(15, 30),
  ].join("");

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
};

/**
 * A run of the shuffled test: two sittings, each a fresh child's under a seed of its own.
 */
type ShuffleRun = Readonly<{
  first: `${string}-${string}-${string}-${string}-${string}`;
  second: `${string}-${string}-${string}-${string}-${string}`;
}>;

const shuffleRuns: Gen<ShuffleRun> = (source) => ({
  first: decisionSeed(source),
  second: decisionSeed(source),
});

/**
 * A test's members in the order a sitting under `decision` presents them, plate's protocol stated
 * apart from the database: each member of no shuffling section at its place in the document, and
 * each run of one shuffling section's members (`block`) over the places it holds, ranked by
 * HMAC-SHA-256 keyed by the decision's text over "ordering", the package's name and its item ref's
 * identifier, joined by U+001F (plate's keyedDigest), lowest first (§5.98, §5.98.1).
 *
 * @param decision - The sitting's decision seed.
 * @param members - The test's members in document order, each shuffling section's one run.
 * @returns Its members, item ref and document, in presented order.
 */
const drawnOrderOf = <
  M extends { readonly block: string | undefined; readonly path: string; readonly ref: string },
>(
  decision: string,
  members: readonly M[],
): readonly M[] => {
  const runs: M[][] = [];
  for (const member of members) {
    const run = runs.at(-1);
    if (run !== undefined && member.block !== undefined && run[0]?.block === member.block) {
      run.push(member);
    } else {
      runs.push([member]);
    }
  }

  return runs.flatMap((run) =>
    Arr.sort(
      run.map((member) => ({
        member,
        rank: createHmac("sha256", decision)
          .update(["ordering", PACKAGE, member.ref].join("\u001F"))
          .digest("hex"),
      })),
      Order.mapInput(Order.String, ({ rank }: { readonly rank: string }) => rank),
    ).map(({ member }) => member),
  );
};

/**
 * The shuffled test's members in the order a sitting under `decision` presents them
 * ({@link drawnOrderOf}): its one section shuffles all six.
 *
 * @param decision - The sitting's decision seed.
 */
const shuffledOrderOf = (decision: string) =>
  drawnOrderOf(
    decision,
    shuffledMembers.map((member) => ({ ...member, block: "section" })),
  );

/**
 * The situations the shuffle runs must reach.
 */
const shuffleSituations = [
  "a shuffled start presents the least-ranked member",
  "a member ahead of its rank is refused",
  "a member behind the one presented is refused",
  "a resumption presents the member its candidate left",
  "a sitting walks its section in rank order",
  "a sitting's order is not its document's",
  "two sittings of the test, two orders",
  "MemberPlace places a sitting's members as it presents them",
  "a mixed start presents the first member by place",
  "a shuffled member ahead of its section's first is refused",
  "a member after a shuffling section waits for all of it",
  "a member before a shuffling section is never returned to",
  "a member several places back is never returned to",
  "a mixed sitting walks its members, then each section in rank order",
  "a nonlinear sitting is placed in its order and moves freely",
  "an ordering of whitespace and a comment, over refs fixed false, is delivered",
  "an individual part's sitting starts at its least-ranked member",
] as const;

type ShuffleSituation = (typeof shuffleSituations)[number];

/**
 * One shuffle run: each of its two seeds a fresh child's sitting of the shuffled test, taken by the
 * test runtime's own take; the first started where it begins, held to present the first member of
 * its order; the third member presented, refused by "Linear in order"; the second presented; the
 * sitting suspended and resumed, held to present the second again; the first presented, refused by
 * "Linear never back"; then the rest presented in order, and every presentation of the sitting held
 * to the order {@link shuffledOrderOf} gives. The second sitting is started and walked the same
 * way, and held to its own seed's order.
 *
 * @param run - The two seeds.
 * @param child - The run's fresh child, a suffix of which names each sitting's child.
 * @param note - Records the situation the run reaches.
 */
const holdShuffle = (run: ShuffleRun, child: string, note: (situation: ShuffleSituation) => void) =>
  Effect.gen(function* hold() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const calls = yield* gradedCalls;
    const walked = (
      seed: `${string}-${string}-${string}-${string}-${string}`,
      learner: string,
      probe: boolean,
    ) =>
      Effect.gen(function* walk() {
        const order = shuffledOrderOf(seed);
        const sitting = { child: learner, stage: toSittingKey(1n) };
        const taken = yield* db.workload.takeSitting.once({
          facts: {},
          params: { ...sitting, package: PACKAGE, path: SHUFFLED_TEST, seed: toDecisionSeed(seed) },
        });
        assert.strictEqual(taken._tag, "accepted", `${seed}: the sitting, as the take writes it`);

        const started = yield* db.workload.startFirstTest.once({ facts: {}, params: sitting });
        assert.strictEqual(started._tag, "accepted", `${seed}: the start`);

        const at = (i: number) => Option.getOrThrow(Arr.get(order, i));
        const presentAt = (i: number) =>
          Effect.result(calls.present({ ...sitting, item: at(i).ref }));
        if (probe) {
          const ahead = yield* presentAt(2);
          assert.isTrue(
            Result.isFailure(ahead) &&
              ahead.failure._tag === "refused" &&
              refusedBy(ahead.failure.refused, ["Linear in order"]),
            `${seed}: the third member first, refused by "Linear in order", got ${Formatter.format(ahead)}`,
          );
          note("a member ahead of its rank is refused");
        }

        assert.strictEqual(
          Result.getOrThrow(yield* presentAt(1))._tag,
          "accepted",
          `${seed}: the second member`,
        );
        if (probe) {
          const suspended = yield* db.workload.suspendTest.once({ facts: {}, params: sitting });
          assert.strictEqual(suspended._tag, "accepted", `${seed}: the suspension`);

          const resumed = yield* db.workload.resumeLastTest.once({ facts: {}, params: sitting });
          assert.strictEqual(resumed._tag, "accepted", `${seed}: the resumption`);

          const behind = yield* presentAt(0);
          assert.isTrue(
            Result.isFailure(behind) &&
              behind.failure._tag === "refused" &&
              refusedBy(behind.failure.refused, ["Linear never back"]),
            `${seed}: the first member again, refused by "Linear never back", got ${Formatter.format(behind)}`,
          );
          note("a member behind the one presented is refused");
        }

        for (const i of [...order.keys()].slice(2)) {
          assert.strictEqual(
            Result.getOrThrow(yield* presentAt(i))._tag,
            "accepted",
            `${seed}: member ${String(i + 1)} of its order`,
          );
        }

        const presented = Arr.fromIterable(
          yield* db.workload.presentationsOf.once({ facts: {}, params: { child: learner } }),
        ).map(({ path }) => path);
        const expected = probe
          ? [at(0).path, at(1).path, at(1).path, ...order.slice(2).map(({ path }) => path)]
          : order.map(({ path }) => path);
        assert.deepStrictEqual<unknown>(
          presented,
          expected,
          `${seed}: the sitting presents its section in its ranks' order`,
        );
        assert.deepStrictEqual<unknown>(
          Arr.fromIterable(
            yield* db.workload.placesOf.once({ facts: {}, params: { child: learner } }),
          ).map(({ path }) => path),
          order.map(({ path }) => path),
          `${seed}: MemberPlace places the sitting's members in its ranks' order`,
        );
        note("a shuffled start presents the least-ranked member");
        note("a sitting walks its section in rank order");
        note("MemberPlace places a sitting's members as it presents them");
        if (probe) {
          note("a resumption presents the member its candidate left");
        }

        if (order.some(({ ref }, i) => ref !== shuffledMembers[i]?.ref)) {
          note("a sitting's order is not its document's");
        }

        return order.map(({ ref }) => ref);
      });

    const first = yield* walked(run.first, `${child}a`, true);
    const second = yield* walked(run.second, `${child}b`, false);
    if (first.join(",") !== second.join(",")) {
      note("two sittings of the test, two orders");
    }

    /**
     * A fresh sitting of `test` under `seed`, taken and started: what it presented first, and its
     * places' item documents in order.
     */
    const started = (
      test: string,
      seed: `${string}-${string}-${string}-${string}-${string}`,
      learner: string,
    ) =>
      Effect.gen(function* start() {
        const sitting = { child: learner, stage: toSittingKey(1n) };
        const taken = yield* db.workload.takeSitting.once({
          facts: {},
          params: { ...sitting, package: PACKAGE, path: test, seed: toDecisionSeed(seed) },
        });
        assert.strictEqual(taken._tag, "accepted", `${test} ${seed}: the take`);

        const entered = yield* db.workload.startFirstTest.once({ facts: {}, params: sitting });
        assert.strictEqual(entered._tag, "accepted", `${test} ${seed}: the start`);

        return {
          places: Arr.fromIterable(
            yield* db.workload.placesOf.once({ facts: {}, params: { child: learner } }),
          ).map(({ path }) => path),
          present: (ref: string) => Effect.result(calls.present({ ...sitting, item: ref })),
          presented: Arr.fromIterable(
            yield* db.workload.presentationsOf.once({ facts: {}, params: { child: learner } }),
          ).map(({ path }) => path),
        };
      });

    const mixed = drawnOrderOf(run.first, mixedMembers);
    const mixedAt = (i: number) => Option.getOrThrow(Arr.get(mixed, i));
    const linear = yield* started(SHUFFLED_MIXED_TEST, run.first, `${child}c`);
    assert.deepStrictEqual<unknown>(linear.presented, [SHORT], `${run.first}: the mixed start`);
    note("a mixed start presents the first member by place");

    const ahead = yield* linear.present(mixedAt(2).ref);
    assert.isTrue(
      Result.isFailure(ahead) &&
        ahead.failure._tag === "refused" &&
        refusedBy(ahead.failure.refused, ["Linear in order"]),
      `${run.first}: the first section's second-ranked first, refused by "Linear in order", got ${Formatter.format(ahead)}`,
    );
    note("a shuffled member ahead of its section's first is refused");

    const past = yield* linear.present(OPEN_REF);
    assert.isTrue(
      Result.isFailure(past) &&
        past.failure._tag === "refused" &&
        refusedBy(past.failure.refused, ["Linear in order"]),
      `${run.first}: the member after both sections, refused by "Linear in order", got ${Formatter.format(past)}`,
    );
    note("a member after a shuffling section waits for all of it");
    assert.strictEqual(
      Result.getOrThrow(yield* linear.present(mixedAt(1).ref))._tag,
      "accepted",
      `${run.first}: the first section's first-ranked`,
    );

    const back = yield* linear.present(MEMBER);
    assert.isTrue(
      Result.isFailure(back) &&
        back.failure._tag === "refused" &&
        refusedBy(back.failure.refused, ["Linear never back"]),
      `${run.first}: the first member again, refused by "Linear never back", got ${Formatter.format(back)}`,
    );
    note("a member before a shuffling section is never returned to");
    for (const i of [...mixed.keys()].slice(2)) {
      assert.strictEqual(
        Result.getOrThrow(yield* linear.present(mixedAt(i).ref))._tag,
        "accepted",
        `${run.first}: mixed member ${String(i + 1)} of its order`,
      );
    }

    const farBack = yield* linear.present(mixedAt(2).ref);
    assert.isTrue(
      Result.isFailure(farBack) &&
        farBack.failure._tag === "refused" &&
        refusedBy(farBack.failure.refused, ["Linear never back"]),
      `${run.first}: the third member after the sixth, three places back, refused by "Linear never back", got ${Formatter.format(farBack)}`,
    );
    note("a member several places back is never returned to");
    assert.deepStrictEqual<unknown>(
      Arr.fromIterable(
        yield* db.workload.presentationsOf.once({ facts: {}, params: { child: `${child}c` } }),
      ).map(({ path }) => path),
      mixed.map(({ path }) => path),
      `${run.first}: the mixed sitting presents its members, each section in its ranks' order`,
    );
    assert.deepStrictEqual<unknown>(
      linear.places,
      mixed.map(({ path }) => path),
      `${run.first}: MemberPlace places the mixed sitting's members in its order`,
    );
    note("a mixed sitting walks its members, then each section in rank order");

    const free = drawnOrderOf(run.second, mixedMembers);
    const nonlinear = yield* started(SHUFFLED_FREE_TEST, run.second, `${child}d`);
    assert.deepStrictEqual<unknown>(nonlinear.presented, [SHORT], `${run.second}: the free start`);
    assert.deepStrictEqual<unknown>(
      nonlinear.places,
      free.map(({ path }) => path),
      `${run.second}: MemberPlace places the nonlinear sitting's members in its order`,
    );
    for (const ref of [OPEN_REF, MEMBER, Option.getOrThrow(Arr.last(free)).ref]) {
      assert.strictEqual(
        Result.getOrThrow(yield* nonlinear.present(ref))._tag,
        "accepted",
        `${run.second}: the nonlinear sitting presents ${ref}`,
      );
    }
    note("a nonlinear sitting is placed in its order and moves freely");

    const loose = drawnOrderOf(run.first, looseMembers);
    const looseSitting = yield* started(SHUFFLED_LOOSE_TEST, run.first, `${child}e`);
    assert.deepStrictEqual<unknown>(
      [looseSitting.presented, looseSitting.places],
      [loose.slice(0, 1).map(({ path }) => path), loose.map(({ path }) => path)],
      `${run.first}: the loose sitting starts at its least-ranked member and places its order`,
    );
    note("an ordering of whitespace and a comment, over refs fixed false, is delivered");

    const individual = shuffledOrderOf(run.second);
    const alone = yield* started(SHUFFLED_INDIVIDUAL_TEST, run.second, `${child}f`);
    assert.deepStrictEqual<unknown>(
      [alone.presented, alone.places],
      [individual.slice(0, 1).map(({ path }) => path), individual.map(({ path }) => path)],
      `${run.second}: the individual sitting, FastMath's shape, starts at its least-ranked member and places its order`,
    );
    note("an individual part's sitting starts at its least-ranked member");
  });

/**
 * A run of up to twelve beacons, sent in order or in a drawn order.
 */
const beaconRuns: Gen<BeaconRun> = (source) => {
  const gaps = array(gapOf, { max: 11, min: 0 })(source);
  const places = Array.from({ length: gaps.length + 1 }, (_, place) => place);
  const order = boolean(source)
    ? shuffled(places, { max: places.length, min: places.length })(source)
    : places;

  return { gaps, midnight: boolean(source), order };
};

/**
 * The situations the beacon runs must reach.
 */
const beaconSituations = [
  "a window grown",
  "a gap of exactly the grace joins",
  "a gap past the grace opens a window",
  "a beacon out of order adds nothing",
  "a window across a UTC midnight",
  "a lone beacon credits nothing",
] as const;

type BeaconSituation = (typeof beaconSituations)[number];

/**
 * One run of beacons, each sent at the reading it draws, the instant of the moved clock the case
 * states for it, on a fresh child's entered sitting, and held to the serial reference: the windows
 * {@link windowsOfReadings} gives, the on-screen visit's present time by day
 * {@link creditByDayOf} gives, and the greatest reading as its last beacon.
 *
 * @param run - The run.
 * @param child - The case's fresh child.
 * @param note - Records the situations the run reaches.
 */
const holdBeacons = (run: BeaconRun, child: string, note: (situation: BeaconSituation) => void) =>
  Effect.gen(function* hold() {
    const { at, began, db, presence, sitting } = yield* enteredSitting("a run of beacons", child);
    const offsets = [0n];
    for (const gap of run.gaps) {
      offsets.push((offsets.at(-1) ?? 0n) + BigInt(gap));
    }

    const span = offsets.at(-1) ?? 0n;
    const base = run.midnight ? (began / dayMicros + 2n) * dayMicros - span / 2n : began;
    const readings = offsets.map((offset) => base + offset);

    const signs: Sign[] = [{ at: began, session: 0 }];
    for (const place of run.order) {
      const reading = Arr.getUnsafe(readings, place);
      const latest = signs.reduce((most, sign) => (sign.at > most ? sign.at : most), 0n);
      const beaconed = yield* at(
        reading,
        presence.workload.beaconTest.once({ facts: {}, params: sitting }),
      );
      assert.strictEqual(
        beaconed._tag,
        reading > latest ? "accepted" : "unchanged",
        `the beacon at ${String(reading)}: a reading at or before the latest sign adds nothing`,
      );
      if (reading < latest) {
        note("a beacon out of order adds nothing");
      }

      signs.push({ at: reading, session: 0 });
    }

    const sorted = signs.map((sign) => sign.at).toSorted((a, b) => (a < b ? -1 : 1));
    const expected = windowsOfSigns(signs);
    const credit = creditByDayOf(expected, began);
    const reads = yield* presenceReadsOf(db, child);
    assert.deepStrictEqual<unknown>(
      reads.windows,
      expected,
      "the windows, against the serial reference",
    );
    assert.deepStrictEqual<unknown>(
      reads.credits,
      new Map(credit.size === 0 ? [] : [[began, sumOf(credit.values())]]),
      "the on-screen visit's present time, against the serial reference",
    );
    assert.strictEqual(reads.last, sorted.at(-1), "the last beacon, the greatest reading");

    const days = Arr.fromIterable(
      yield* db.workload.presentTimesOf.once({ facts: {}, params: { child } }),
    ).map((row) => [row.day, BigInt(row.micros.toString())] as const);
    assertThat(
      days,
      allOf([
        isSortedBy(Order.mapInput(Order.String, ([day]: readonly [string, bigint]) => day)),
        multisetOf([...credit.entries()]),
      ]),
      "the present time by UTC day, in day order, against the serial reference",
    );

    if (expected.some(([start, end]) => end - start > 1n)) {
      note("a window grown");
    }

    if (
      sorted.some(
        (reading, index) => index > 0 && reading - Arr.getUnsafe(sorted, index - 1) === grace,
      )
    ) {
      note("a gap of exactly the grace joins");
    }

    if (expected.length > 1) {
      note("a gap past the grace opens a window");
    }

    if (credit.size > 1) {
      note("a window across a UTC midnight");
    }

    if (expected.some(([start, end]) => end - start === 1n)) {
      note("a lone beacon credits nothing");
    }
  });

/**
 * A guarded take's case: a fresh child's take of the untimed test through the test runtime's own
 * take bound as an application binds it, its `taken` guarded by the child's unended sittings of the
 * test (`takeGuarded`), once, or twice.
 */
type GuardedTakeCase = Readonly<{ again: boolean; name: string }>;

/**
 * The guarded take's space, the guard's whole domain: the child holds no unended sitting of the
 * test when it takes, or holds the one its first take wrote and takes again.
 */
const guardedTakeSpace: Gen<GuardedTakeCase> = map(boolean, (again): GuardedTakeCase => ({
  again,
  name: again ? "a take, then another of the same test" : "a first take",
}));

/**
 * The situations the guarded take's space must reach.
 */
const guardedTakeSituations = [
  "a first take: an item session per member",
  "a take again: the child's unended sitting guards it, and it writes nothing",
] as const;

type GuardedTakeSituation = (typeof guardedTakeSituations)[number];

/**
 * One guarded take: the take writes the sitting's test session, each member's item session, its
 * template processing's values and the record each begins with in one stratum, reading its
 * `taken` once, so the guard `taken` states holds for every write of it, though the sitting it
 * writes makes the guard false: each member's item session holds its start record ("Start of every
 * session"), its `completionStatus` at least; a second take of the same test, its guard now false,
 * writes nothing.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdGuardedTake = (
  c: GuardedTakeCase,
  child: string,
  note: (situation: GuardedTakeSituation) => void,
) =>
  Effect.gen(function* hold() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const take = (stage: SittingKeyValue) =>
      db.workload.takeGuarded.once({
        facts: {},
        params: { child, package: PACKAGE, path: UNTIMED_TEST, seed: DECISION, stage },
      });
    const sessions = Effect.map(
      db.workload.sessionsOf.once({ facts: {}, params: { child } }),
      (rows) => Arr.fromIterable(rows).map(({ path }) => path),
    );

    const first = yield* take(toSittingKey(1n));
    assert.strictEqual(first._tag, "accepted", `${c.name}: the first take`);

    const taken = yield* sessions;
    assert.deepStrictEqual<unknown>(taken, [OTHER, SHORT], `${c.name}: an item session per member`);

    note("a first take: an item session per member");

    if (!c.again) {
      return;
    }

    const again = yield* take(toSittingKey(2n));
    assert.strictEqual(again._tag, "unchanged", `${c.name}: the second take, guarded`);
    assert.deepStrictEqual<unknown>(yield* sessions, taken, `${c.name}: no item session added`);
    note("a take again: the child's unended sitting guards it, and it writes nothing");
  });

/**
 * A move of a two-part run, each through the test runtime's own programs on the run's sitting, the
 * member a move names by its place in the test's order (0 to 4, {@link partMembers}): a start at a
 * member (`startTest`); an answer or a skip of the member on screen, graded (the graded calls'
 * `answer`), moving on to the member after it or staying; a presentation of a member, graded with
 * the ends of the parts it leaves (the graded calls' `present`, every presentation's one path); a
 * save of a member with a value (`saveTestItem`); the end through the first part or the
 * last, graded (the graded calls' `endPart`); a suspension (`suspendTest`); and a resumption where
 * the candidate left it (`resumeLastTest`).
 */
type PartsMove =
  | Readonly<{ at: number; kind: "start" | "present" | "save" }>
  | Readonly<{ kind: "answer" | "skip"; moveOn: boolean }>
  | Readonly<{ kind: "finish"; last: boolean }>
  | Readonly<{ kind: "suspend" | "resume" }>;

/**
 * A two-part run: the test (`free`, the one whose first part is nonlinear and simultaneous, else
 * the one whose parts are both linear and individual) and its moves on a fresh child.
 */
type PartsRun = Readonly<{ free: boolean; moves: readonly PartsMove[] }>;

/**
 * What the model holds of a two-part sitting between moves: whether it was entered and has an
 * open candidate session, which parts ended, its presentations in order by member, and each
 * member's attempts, the attempts with no response value among them, whether it holds a save, and
 * whether it holds one since its last attempt. Every attempt is graded in the write that makes it
 * (an answer's, and each a part's end closes), so none awaits its response processing.
 */
interface PartsState {
  readonly attempts: readonly number[];
  readonly ended: readonly [boolean, boolean];
  readonly open: boolean;
  readonly presented: readonly number[];
  readonly saved: readonly boolean[];
  readonly savedSince: readonly boolean[];
  readonly started: boolean;
  readonly valueless: readonly number[];
}

/**
 * What a move must do: be accepted, write nothing, write its sign of presence alone (`signed`, a
 * save of a member whose one attempt closed it, in an open candidate session, on the database's
 * clock: {@link signedAlone}), find no item session to answer (`closed`, an answer of a member
 * whose one attempt closed it), or be refused naming one of the laws.
 */
type PartsWant =
  | Readonly<{ kind: "accepted" | "closed" | "signed" | "unchanged" }>
  | Readonly<{ kind: "refused"; laws: readonly LedgerLawName[] }>
  | Readonly<{ kind: "refusedAlone"; law: EndedPartLaw }>;

/**
 * The laws of a move into an ended part, each the one law that refuses it: a presentation of a
 * member of the part, and a response snapshot of one.
 */
type EndedPartLaw = "Ended part never presented" | "Ended part never saved";

/**
 * The situations the two-part runs must reach.
 */
const partsSituations = [
  "a move enters the next part with nothing between",
  "a part's last member skipped on into the next part: the skip its one attempt with no response",
  "the test's last member ended unanswered: its one attempt with no response",
  "a forced end ends every remaining part at once",
  "the move out of a simultaneous part submits its shown members, graded in its write",
  "a forward jump inside a nonlinear first part",
  "a resumption after a part's end enters the next part's first member",
  "refused: Parts in turn",
  "refused: Ended part never presented",
  "refused: a back-step from the second part into the first",
  "refused: Ended part never saved",
  "refused: Linear never back inside the second part",
  "refused: Submitted together, a simultaneous part left with no finish",
  "refused: an answer in a simultaneous part, moving on into the next part, submits nothing alone",
  "into an ended part, refused by its law alone: a presentation, both parts linear",
  "into an ended part, refused by its law alone: a presentation, the first part simultaneous",
  "into an ended part, refused by its law alone: an answer of its member on screen",
  "into an ended part, refused by its law alone: a skip of its member on screen",
  "into an ended part: an end through it writes nothing",
] as const;

type PartsSituation = (typeof partsSituations)[number];

/**
 * One move's verdict under the model: what it must do, the state after it, and the situations it
 * reaches.
 */
type PartsStep = readonly [PartsWant, PartsState, readonly PartsSituation[]];

/**
 * The member places of a two-part test: its first part's three, then its second's two.
 */
const partPlaces = 5;

/**
 * The part of the member at `m`: 0 the first, 1 the second.
 *
 * @param m - The member's place.
 */
const partOf = (m: number): 0 | 1 => (m < 3 ? 0 : 1);

/**
 * Whether part `p` of the run's test is simultaneous (and nonlinear): the free test's first.
 *
 * @param free - Whether the run's test is the free one.
 * @param p - The part.
 */
const togetherIn = (free: boolean, p: 0 | 1) => free && p === 0;

/**
 * Whether the member at `m` takes any number of attempts: `part-u` of the linear test, whose item
 * ref states `max-attempts` 0.
 *
 * @param free - Whether the run's test is the free one.
 * @param m - The member's place.
 */
const unlimitedIn = (free: boolean, m: number) => !free && m === 1;

/**
 * A list with the value at `m` replaced.
 *
 * @param values - The list.
 * @param m - The place.
 * @param value - The value.
 */
const replacedAt = <A>(values: readonly A[], m: number, value: A): readonly A[] =>
  values.map((held, i) => (i === m ? value : held));

/**
 * The member on screen: the latest presentation's.
 *
 * @param s - The state.
 */
const shownOf = (s: PartsState) => s.presented.at(-1);

/**
 * The laws a presentation of `m` breaks, given the parts ended after the move and the attempts
 * after it, and whether the presentation may cross into its part (a move does, an entry does not).
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state before the move.
 * @param m - The member presented.
 * @param after - The parts ended and the attempts after the move.
 * @param crosses - Whether the presentation ends the parts before its own.
 */
const presentationLawsOf = (
  free: boolean,
  s: PartsState,
  m: number,
  after: Readonly<{ attempts: readonly number[]; ended: readonly [boolean, boolean] }>,
  crosses: boolean,
): readonly LedgerLawName[] => {
  const p = partOf(m);
  const linear = !togetherIn(free, p);
  const unattempted = (x: number) => (after.attempts[x] ?? 0) === 0;

  if (s.ended[p]) {
    return ["Ended part never presented"];
  }

  return [
    ...(p === 1 && !after.ended[0] && !crosses ? (["Parts in turn"] as const) : []),
    ...(linear && m !== 0 && m !== 3 && !s.presented.includes(m - 1)
      ? (["Linear in order"] as const)
      : []),
    ...(linear && m !== 2 && m !== 4 && s.presented.includes(m + 1)
      ? (["Linear never back"] as const)
      : []),
    ...(s.presented.some((x) => x !== m && !togetherIn(free, partOf(x)) && unattempted(x))
      ? (["In turn"] as const)
      : []),
    ...(after.ended[0] &&
    togetherIn(free, 0) &&
    s.presented.some((x) => partOf(x) === 0 && unattempted(x))
      ? (["Submitted together"] as const)
      : []),
  ];
};

/**
 * The close a part's end runs over the parts `ended`: every shown member of an ended simultaneous
 * part with no attempt, and the member on screen of an ended individual linear part whose attempt
 * is in progress, each from its latest save, else with no response value.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state the close reads, its presentations the move's.
 * @param ended - The parts ended.
 */
const closedOf = (free: boolean, s: PartsState, ended: readonly [boolean, boolean]) => {
  const shown = shownOf(s);
  const inProgress = (m: number) =>
    (s.attempts[m] ?? 0) === 0 || (unlimitedIn(free, m) && (s.savedSince[m] ?? false));
  const submitted = new Set(
    s.presented.filter((m) =>
      togetherIn(free, partOf(m))
        ? ended[partOf(m)] && (s.attempts[m] ?? 0) === 0
        : m === shown && ended[partOf(m)] && inProgress(m),
    ),
  );

  return {
    ...s,
    attempts: s.attempts.map((held, m) => (submitted.has(m) ? held + 1 : held)),
    ended,
    savedSince: s.savedSince.map((held, m) => !submitted.has(m) && held),
    valueless: s.valueless.map((held, m) =>
      submitted.has(m) && !(s.saved[m] ?? false) ? held + 1 : held,
    ),
  };
};

/**
 * The situations a refused presentation of `m` reaches.
 *
 * @param s - The state before it.
 * @param laws - The laws it breaks.
 * @param m - The member it presents.
 */
const refusedSituationsOf = (
  s: PartsState,
  laws: readonly LedgerLawName[],
  m: number,
): readonly PartsSituation[] => {
  const shown = shownOf(s);
  const [only] = laws;
  const alone = laws.length === 1;

  return [
    ...(laws.includes("Parts in turn") ? (["refused: Parts in turn"] as const) : []),
    ...(laws.includes("Ended part never presented")
      ? (["refused: Ended part never presented"] as const)
      : []),
    ...(laws.includes("Ended part never presented") &&
    shown !== undefined &&
    partOf(shown) === 1 &&
    partOf(m) === 0
      ? (["refused: a back-step from the second part into the first"] as const)
      : []),
    ...(alone && only === "Linear never back" && partOf(m) === 1
      ? (["refused: Linear never back inside the second part"] as const)
      : []),
    ...(alone && only === "Submitted together"
      ? (["refused: Submitted together, a simultaneous part left with no finish"] as const)
      : []),
  ];
};

/**
 * A move into an ended part, refused by the one law of that part's end: the move writes nothing
 * beyond itself, so no other law's premise stands.
 *
 * @param s - The state, unchanged.
 * @param law - The law.
 * @param reached - The situations it reaches.
 */
const refusedAloneStep = (
  s: PartsState,
  law: EndedPartLaw,
  reached: readonly PartsSituation[],
): PartsStep => [{ kind: "refusedAlone", law }, s, reached];

/**
 * Whether an answer or a skip of `m`, the member on screen, is a move into an ended part and that
 * alone: in an open candidate session, of a member shown whose part has ended, moving on to no
 * member of an ended part.
 *
 * @param s - The state.
 * @param m - The member on screen.
 * @param next - The member it moves on to, none where it stays.
 */
const intoEndedPart = (s: PartsState, m: number, next: Option.Option<number>): boolean =>
  s.open &&
  s.ended[partOf(m)] &&
  s.presented.includes(m) &&
  !Option.exists(next, (n) => s.ended[partOf(n)]);

/**
 * The situation a presentation into an ended part reaches, by its fixture.
 *
 * @param free - Whether the run's test is the free one.
 */
const intoEndedPresentation = (free: boolean): PartsSituation =>
  free
    ? "into an ended part, refused by its law alone: a presentation, the first part simultaneous"
    : "into an ended part, refused by its law alone: a presentation, both parts linear";

/**
 * Whether a refusal names exactly one law, `law`, and no other.
 *
 * @param refused - The refusal.
 * @param law - The law.
 * @returns Whether it names that law alone.
 */
const refusedAlone = (refused: g.BrokenLaws, law: LedgerLawName) => {
  const laws = refusedLawsOf(refused);

  return laws.length > 0 && laws.every((broken) => broken.law.entry.name === law);
};

/**
 * Whether a move's outcome is what the model says it must be.
 *
 * @param want - What it must do.
 * @param accepted - The outcome of a write that succeeded, none where it failed.
 * @param refusal - The laws that refused it, none where none did.
 * @returns Whether they agree.
 */
const wantHeld = (
  want: PartsWant,
  accepted: Option.Option<Parameters<typeof signedAlone>[0]>,
  refusal: Option.Option<g.BrokenLaws>,
): boolean => {
  switch (want.kind) {
    case "refused": {
      return Option.exists(refusal, (refused) => refusedBy(refused, want.laws));
    }
    case "refusedAlone": {
      return Option.exists(refusal, (refused) => refusedAlone(refused, want.law));
    }
    case "signed": {
      return Option.exists(accepted, signedAlone);
    }
    case "accepted":
    case "closed":
    case "unchanged": {
      return Option.exists(accepted, ({ _tag }) => _tag === want.kind);
    }
  }
};

/**
 * What a move must do, in words.
 *
 * @param want - What it must do.
 */
const wantText = (want: PartsWant): string => {
  switch (want.kind) {
    case "refused": {
      return `refused by one of ${want.laws.join(", ")}`;
    }
    case "refusedAlone": {
      return `refused by ${want.law} alone`;
    }
    case "signed": {
      return "its sign of presence alone";
    }
    case "accepted":
    case "closed":
    case "unchanged": {
      return want.kind;
    }
  }
};

/**
 * An end that ends no part and closes nothing: every attempt was graded in its own write, so it
 * writes nothing.
 *
 * @param s - The state.
 * @param unchanged - The situations it reaches.
 */
const finishAloneStep = (s: PartsState, unchanged: readonly PartsSituation[]): PartsStep => [
  { kind: "unchanged" },
  s,
  unchanged,
];

/**
 * A move that writes nothing.
 *
 * @param s - The state, unchanged.
 */
const unchangedStep = (s: PartsState): PartsStep => [{ kind: "unchanged" }, s, []];

/**
 * A move refused naming one of `laws`.
 *
 * @param s - The state, unchanged.
 * @param laws - The laws.
 * @param reached - The situations it reaches.
 */
const refusedStep = (
  s: PartsState,
  laws: readonly LedgerLawName[],
  reached: readonly PartsSituation[],
): PartsStep => [{ kind: "refused", laws }, s, reached];

/**
 * A start at `at`: once, at an entry no law refuses.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param at - The member.
 */
const startStepOf = (free: boolean, s: PartsState, at: number): PartsStep => {
  if (s.started) {
    return unchangedStep(s);
  }

  const laws = presentationLawsOf(free, s, at, s, false);

  return laws.length > 0
    ? refusedStep(s, laws, refusedSituationsOf(s, laws, at))
    : [{ kind: "accepted" }, { ...s, open: true, presented: [at], started: true }, []];
};

/**
 * A presentation of `at`, graded: the move, the ends of the parts it leaves and what each of those
 * ends submits, in one write; a presentation that crosses no part is the move alone.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param at - The member.
 */
const presentStepOf = (free: boolean, s: PartsState, at: number): PartsStep => {
  if (!s.open) {
    return unchangedStep(s);
  }

  if (s.ended[partOf(at)]) {
    return refusedAloneStep(s, "Ended part never presented", [
      ...refusedSituationsOf(s, ["Ended part never presented"], at),
      intoEndedPresentation(free),
    ]);
  }

  const crosses = partOf(at) === 1 && !s.ended[0];
  const ended: readonly [boolean, boolean] = crosses ? [true, s.ended[1]] : s.ended;
  const after = closedOf(free, { ...s, ended, presented: [...s.presented, at] }, ended);
  const laws = presentationLawsOf(free, s, at, after, true);
  if (laws.length > 0) {
    return refusedStep(s, laws, refusedSituationsOf(s, laws, at));
  }

  const shown = shownOf(s);

  return [
    { kind: "accepted" },
    after,
    [
      ...(crosses ? (["a move enters the next part with nothing between"] as const) : []),
      ...(crosses && free
        ? ([
            "the move out of a simultaneous part submits its shown members, graded in its write",
          ] as const)
        : []),
      ...(free && partOf(at) === 0 && shown !== undefined && at > shown + 1
        ? (["a forward jump inside a nonlinear first part"] as const)
        : []),
    ],
  ];
};

/**
 * A save of `at`, with a value: of a member shown, in an open candidate session, its part not
 * ended; a member closed by its one attempt takes none, and its save, in an open candidate
 * session, is its sign of presence alone (the ruling of 2026-12-01: every save is a sign).
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param at - The member.
 */
const saveStepOf = (free: boolean, s: PartsState, at: number): PartsStep => {
  if ((s.attempts[at] ?? 0) > 0 && !unlimitedIn(free, at)) {
    return s.open ? [{ kind: "signed" }, s, []] : unchangedStep(s);
  }

  const laws: readonly LedgerLawName[] = [
    ...(s.presented.includes(at) ? [] : (["Shown before saved"] as const)),
    ...(s.open ? [] : (["Test snapshot of its session"] as const)),
    ...(s.ended[partOf(at)] ? (["Ended part never saved"] as const) : []),
  ];
  if (laws.length > 0) {
    const [only] = laws;

    return refusedStep(
      s,
      laws,
      laws.length === 1 && only === "Ended part never saved"
        ? ["refused: Ended part never saved"]
        : [],
    );
  }

  return [
    { kind: "accepted" },
    {
      ...s,
      saved: replacedAt(s.saved, at, true),
      savedSince: replacedAt(s.savedSince, at, true),
    },
    [],
  ];
};

/**
 * An answer or a skip of the member on screen, moving on to the member after it where `moveOn`.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param skip - Whether it is a skip.
 * @param moveOn - Whether it moves on.
 */
/**
 * The laws an attempt of `m` breaks: one outside an open candidate session, of a member never
 * shown, of an ended part, or of a simultaneous part before its end. Past the sitting's end its
 * outcome is final (every member attempted, each processed), so the attempt, pending its
 * processing, breaks "Final settled" too, and grizzle names the one law PostgreSQL meets first
 * among them.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param m - The member.
 */
const attemptLawsOf = (free: boolean, s: PartsState, m: number): readonly LedgerLawName[] => {
  const ended = s.ended[partOf(m)];

  return [
    ...(s.open ? [] : (["Test snapshot of its session", "Final settled"] as const)),
    ...(s.presented.includes(m) ? [] : (["In turn"] as const)),
    ...(ended ? (["Ended part never saved"] as const) : []),
    ...(!ended && togetherIn(free, partOf(m)) ? (["Submitted together"] as const) : []),
  ];
};

/**
 * The situations an accepted answer or skip of `m` reaches.
 *
 * @param crosses - Whether its move ends the first part.
 * @param skip - Whether it is a skip.
 * @param m - The member answered.
 */
const answerSituationsOf = (
  crosses: boolean,
  skip: boolean,
  m: number,
): readonly PartsSituation[] => {
  if (!crosses) {
    return [];
  }

  return skip && m === 2
    ? [
        "a move enters the next part with nothing between",
        "a part's last member skipped on into the next part: the skip its one attempt with no response",
      ]
    : ["a move enters the next part with nothing between"];
};

/**
 * An answer or a skip of the member on screen, moving on to the member after it where `moveOn`.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param skip - Whether it is a skip.
 * @param moveOn - Whether it moves on.
 */
const answerStepOf = (free: boolean, s: PartsState, skip: boolean, moveOn: boolean): PartsStep => {
  const m = shownOf(s) ?? 0;
  if ((s.attempts[m] ?? 0) > 0 && !unlimitedIn(free, m)) {
    return [{ kind: "closed" }, s, []];
  }

  const attempts = replacedAt(s.attempts, m, (s.attempts[m] ?? 0) + 1);
  const next = moveOn && m + 1 < partPlaces && s.open ? Option.some(m + 1) : Option.none();
  if (intoEndedPart(s, m, next)) {
    return refusedAloneStep(s, "Ended part never saved", [
      skip
        ? "into an ended part, refused by its law alone: a skip of its member on screen"
        : "into an ended part, refused by its law alone: an answer of its member on screen",
    ]);
  }

  const crosses = Option.exists(
    next,
    (n) => partOf(n) === 1 && !s.ended[0] && !togetherIn(free, partOf(m)),
  );
  const ended: readonly [boolean, boolean] = crosses ? [true, s.ended[1]] : s.ended;
  const laws = [
    ...attemptLawsOf(free, s, m),
    ...Option.match(next, {
      onNone: () => [],
      onSome: (n) => presentationLawsOf(free, s, n, { attempts, ended }, crosses),
    }),
  ];
  if (laws.length > 0) {
    const leaving =
      togetherIn(free, partOf(m)) && Option.exists(next, (n) => partOf(n) === 1) && !s.ended[0];

    return refusedStep(s, laws, [
      ...Option.match(next, { onNone: () => [], onSome: (n) => refusedSituationsOf(s, laws, n) }),
      ...(leaving
        ? ([
            "refused: an answer in a simultaneous part, moving on into the next part, submits nothing alone",
          ] as const)
        : []),
    ]);
  }

  return [
    { kind: "accepted" },
    {
      ...s,
      attempts,
      ended,
      presented: [...s.presented, ...Option.toArray(next)],
      savedSince: replacedAt(s.savedSince, m, false),
      valueless: skip ? replacedAt(s.valueless, m, (s.valueless[m] ?? 0) + 1) : s.valueless,
    },
    answerSituationsOf(crosses, skip, m),
  ];
};

/**
 * The end through the first part or the last, graded in its write.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param last - Whether it ends through the last part.
 */
const finishStepOf = (free: boolean, s: PartsState, last: boolean): PartsStep => {
  const ending = s.open ? [0, 1].filter((p) => (p === 0 || last) && !(s.ended[p] ?? false)) : [];
  if (ending.length === 0) {
    return finishAloneStep(
      s,
      s.open && s.ended[0] ? ["into an ended part: an end through it writes nothing"] : [],
    );
  }

  const ended: readonly [boolean, boolean] = [true, last || s.ended[1]];
  const after = closedOf(free, s, ended);
  const shown = shownOf(s);
  const lastUnanswered =
    ended[1] &&
    shown === partPlaces - 1 &&
    (after.valueless[shown] ?? 0) > (s.valueless[shown] ?? 0);

  return [
    { kind: "accepted" },
    { ...after, open: !ended[1] },
    [
      ...(ending.length === 2 ? (["a forced end ends every remaining part at once"] as const) : []),
      ...(lastUnanswered
        ? (["the test's last member ended unanswered: its one attempt with no response"] as const)
        : []),
    ],
  ];
};

/**
 * The resumption where the candidate left it: the member on screen where its part has not ended,
 * else the next part's first member.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 */
const resumeStepOf = (free: boolean, s: PartsState): PartsStep => {
  const shown = shownOf(s);
  if (!s.started || s.open || s.ended[1] || shown === undefined) {
    return unchangedStep(s);
  }

  const entry = s.ended[partOf(shown)] ? 3 : shown;
  const laws = presentationLawsOf(free, s, entry, s, false);

  return laws.length > 0
    ? refusedStep(s, laws, refusedSituationsOf(s, laws, entry))
    : [
        { kind: "accepted" },
        { ...s, open: true, presented: [...s.presented, entry] },
        entry === shown
          ? []
          : ["a resumption after a part's end enters the next part's first member"],
      ];
};

/**
 * The model of a two-part sitting, one move: from QTI 3.0.1's normative text, written apart from
 * the code: one sequence from the first part's first item to the last part's last (§5.98, reading
 * `parts-in-order`), so a move into a later part ends every part it leaves and an entry into a part
 * before the one before it ends is refused; in a linear part each item in turn, never back (Table
 * 5.159.4); an item of an individual linear part closed when the candidate moves on from it, a
 * skip its one attempt with no response (Tables 7.19.1, 7.19.6, §5.115, reading
 * `linear-individual-move-on-closes`); a simultaneous part's attempts only with its end, which
 * submits every member of it shown (Table 5.159.5); nothing of an ended part presented or saved
 * (§5.79, Table 7.19.3, reading `part-end-closes`); a save or an attempt only of a member shown and
 * inside an open candidate session; and the end of the last part the sitting's, its outcome
 * processing run then and only then (§5.102, reading `outcome-once-at-sitting-end`).
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param move - The move.
 */
const partsStepOf = (free: boolean, s: PartsState, move: PartsMove): PartsStep => {
  switch (move.kind) {
    case "start": {
      return startStepOf(free, s, move.at);
    }
    case "present": {
      return presentStepOf(free, s, move.at);
    }
    case "save": {
      return saveStepOf(free, s, move.at);
    }
    case "answer":
    case "skip": {
      return answerStepOf(free, s, move.kind === "skip", move.moveOn);
    }
    case "finish": {
      return finishStepOf(free, s, move.last);
    }
    case "suspend": {
      return s.open ? [{ kind: "accepted" }, { ...s, open: false }, []] : unchangedStep(s);
    }
    case "resume": {
      return resumeStepOf(free, s);
    }
  }
};

/**
 * A two-part sitting before its take.
 */
const partsInitial: PartsState = {
  attempts: Arr.makeBy(partPlaces, () => 0),
  ended: [false, false],
  open: false,
  presented: [],
  saved: Arr.makeBy(partPlaces, () => false),
  savedSince: Arr.makeBy(partPlaces, () => false),
  started: false,
  valueless: Arr.makeBy(partPlaces, () => 0),
};

/**
 * A run's moves held to the model: each move's want, the situations they reach, and the sitting
 * after the last.
 *
 * @param run - The run.
 */
const partsExpectedOf = (run: PartsRun) => {
  const reached: PartsSituation[] = [];
  const wants: PartsWant[] = [];
  let state = partsInitial;
  for (const move of run.moves) {
    const [want, after, stepReached] = partsStepOf(run.free, state, move);

    wants.push(want);
    for (const situation of stepReached) {
      reached.push(situation);
    }
    state = after;
  }

  return { reached, state, wants } as const;
};

/**
 * A finish drawn by where the candidate stands, now and then: through the first part while a
 * member of it is on screen, so moves into the ended part follow it; and through the last part
 * while its last member is on screen, so that member may end unanswered.
 *
 * @param s - The state.
 * @param shown - The member on screen.
 * @param source - The draw's source.
 * @returns The finish, or none, the move then drawn by its weights.
 */
const endingMoveOf = (
  s: PartsState,
  shown: number | undefined,
  source: Parameters<Gen<PartsMove>>[0],
): PartsMove | undefined => {
  if (!s.open || shown === undefined || int(0, 4)(source) > 0) {
    return undefined;
  }

  if (partOf(shown) === 0 && !s.ended[0]) {
    return { kind: "finish", last: false };
  }

  return shown === partPlaces - 1 && !s.ended[1] ? { kind: "finish", last: true } : undefined;
};

/**
 * One move a run draws in a state: a start first; a resumption, mostly, where the sitting is
 * suspended; else a move of an open session, each kind by its weight.
 *
 * @param s - The state.
 */
const partsMoveOf =
  (s: PartsState): Gen<PartsMove> =>
  (source) => {
    const shown = shownOf(s);
    const member = (lean: number) =>
      int(0, 2)(source) > 0 ? lean : int(0, partPlaces - 1)(source);
    if (!s.started) {
      return { at: member(0), kind: "start" };
    }

    if (!s.open && !s.ended[1] && int(0, 4)(source) > 0) {
      return { kind: "resume" };
    }

    const ending = endingMoveOf(s, shown, source);
    if (ending !== undefined) {
      return ending;
    }

    const next = shown === undefined ? 0 : Math.min(shown + 1, partPlaces - 1);
    const pick = int(0, 15)(source);
    if (pick < 8) {
      return pick < 7
        ? { kind: pick < 5 ? "answer" : "skip", moveOn: true }
        : { kind: "answer", moveOn: false };
    }

    if (pick < 11) {
      const back = Math.max((shown ?? 0) - 1, 0);

      return {
        at: int(0, 3)(source) === 0 ? back : member(next),
        kind: "present",
      };
    }

    if (pick < 14) {
      return pick < 12
        ? { at: member(shown ?? 0), kind: "save" }
        : { kind: "finish", last: boolean(source) };
    }

    return { kind: "suspend" };
  };

/**
 * The two-part runs: the test, then two to ten moves, each drawn by weights that follow the
 * model's state ({@link partsMoveOf}), so a run reaches the boundary and past it as a child does,
 * and every move is still drawn from every kind.
 */
const partsRuns: Gen<PartsRun> = (source) => {
  const free = boolean(source);
  const length = int(2, 10)(source);
  const moves: PartsMove[] = [];
  let state = partsInitial;
  while (moves.length < length) {
    const move = partsMoveOf(state)(source);

    moves.push(move);
    [, state] = partsStepOf(free, state, move);
  }

  return { free, moves };
};

/**
 * A run of `free`'s test that begins with `prefix` and goes on by the drawn moves
 * ({@link partsMoveOf}) for up to four more: an aim at a situation the prefix reaches.
 *
 * @param free - Whether the run's test is the free one.
 * @param prefix - The moves it begins with.
 */
const continuedFrom =
  (free: boolean, prefix: readonly PartsMove[]): Gen<PartsRun> =>
  (source) => {
    const length = prefix.length + int(0, 4)(source);
    const moves: PartsMove[] = [];
    let state = partsInitial;
    for (const move of prefix) {
      moves.push(move);
      [, state] = partsStepOf(free, state, move);
    }

    while (moves.length < length) {
      const move = partsMoveOf(state)(source);

      moves.push(move);
      [, state] = partsStepOf(free, state, move);
    }

    return { free, moves };
  };

/**
 * The runs aimed at the situations a draw of every kind of move reaches seldom: each the shortest
 * way there, then drawn moves. A step back inside the linear second part is refused by "Linear
 * never back" alone only where the member on screen has its attempt, else "In turn" refuses it
 * too; so the aim answers the last member, staying, before it steps back.
 */
const partsAims = {
  "a forward jump inside a nonlinear first part": continuedFrom(true, [
    { at: 0, kind: "start" },
    { at: 2, kind: "present" },
  ]),
  "a part's last member skipped on into the next part: the skip its one attempt with no response":
    continuedFrom(false, [
      { at: 0, kind: "start" },
      { kind: "answer", moveOn: true },
      { kind: "answer", moveOn: true },
      { kind: "skip", moveOn: true },
    ]),
  "into an ended part, refused by its law alone: a skip of its member on screen": continuedFrom(
    false,
    [
      { at: 0, kind: "start" },
      { kind: "answer", moveOn: true },
      { kind: "finish", last: false },
      { kind: "skip", moveOn: false },
    ],
  ),
  "refused: Ended part never saved": continuedFrom(false, [
    { at: 0, kind: "start" },
    { kind: "answer", moveOn: true },
    { kind: "finish", last: false },
    { at: 1, kind: "save" },
  ]),
  "refused: Linear never back inside the second part": continuedFrom(false, [
    { at: 0, kind: "start" },
    { kind: "answer", moveOn: true },
    { kind: "answer", moveOn: true },
    { kind: "answer", moveOn: true },
    { kind: "answer", moveOn: true },
    { kind: "answer", moveOn: false },
    { at: 3, kind: "present" },
  ]),
} as const;

/**
 * A two-part test's member, by its item ref's identifier.
 */
type PartRef = (typeof partMembers)[number]["ref"];

/**
 * The item ref of each two-part member's item document.
 */
const partRefOf: ReadonlyMap<string, PartRef> = new Map(
  partMembers.map(({ path, ref }) => [path, ref]),
);

/**
 * The item ref of the member at `m`.
 *
 * @param m - The member's place.
 */
const partRefAt = (m: number): PartRef => partMembers[m]?.ref ?? "part-a";

/**
 * A text response to the member at `m`, its value naming the member and `how`.
 *
 * @param m - The member's place.
 * @param how - What gave it, a save or an answer.
 */
const partTextOf = (m: number, how: string) => stringResponse(`${partRefAt(m)} ${how}`);

/**
 * One two-part run: a fresh child's sitting of its test, taken by the test runtime's own take, each
 * move held to what the model says it must do, then the sitting held to the model's: each member's
 * attempts and those with no response value, its presentations in order, and whether it is final
 * with its test's outcome processing run, none before its end ("Run after the end").
 *
 * @param run - The run.
 * @param child - The run's fresh child.
 * @param note - Records the situation the run reaches.
 */
const holdParts = (run: PartsRun, child: string, note: (situation: PartsSituation) => void) =>
  Effect.gen(function* hold() {
    const expected = partsExpectedOf(run);
    for (const situation of expected.reached) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const calls = yield* gradedCalls;
    const sitting = { child, stage: toSittingKey(1n) };
    const given = toBrowserReading(1n);
    const test = run.free ? PARTS_FREE_TEST : PARTS_TEST;
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: test, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${test}: the sitting, as the take writes it`);

    const moveOf = (move: PartsMove, s: PartsState) =>
      Effect.gen(function* moved() {
        const shown = shownOf(s) ?? 0;
        const next =
          (move.kind === "answer" || move.kind === "skip") && move.moveOn && shown + 1 < partPlaces
            ? [{ item: partRefAt(shown + 1) }]
            : [];
        switch (move.kind) {
          case "start": {
            return yield* db.workload.startTest.once({
              facts: {},
              params: { ...sitting, item: partRefAt(move.at) },
            });
          }
          case "present": {
            return yield* calls.present({ ...sitting, item: partRefAt(move.at) });
          }
          case "save": {
            const item = partRefAt(move.at);

            return yield* db.workload.saveTestItem.once({
              facts: {},
              params: {
                ...sitting,
                given,
                item,
                ...(yield* cellRowsOf(partTextOf(move.at, "saved"))),
                ...(yield* saveAnchorOf(
                  db.workload.answerInputs.once({
                    facts: {},
                    params: { child: sitting.child, item, stage: sitting.stage },
                  }),
                )),
              },
            });
          }
          case "skip": {
            return yield* calls.answer(
              { ...sitting, given, item: partRefAt(shown), next },
              { kind: "default" },
            );
          }
          case "answer": {
            return yield* calls.answer(
              { ...sitting, given, item: partRefAt(shown), next },
              { kind: "posted", values: partTextOf(shown, "answered") },
            );
          }
          case "finish": {
            return yield* calls.endPart({
              ...sitting,
              by: "candidate",
              part: move.last ? "second" : "first",
            });
          }
          case "suspend": {
            return yield* db.workload.suspendTest.once({ facts: {}, params: sitting });
          }
          case "resume": {
            return yield* db.workload.resumeLastTest.once({ facts: {}, params: sitting });
          }
        }
      });

    yield* Effect.reduce(
      Arr.zip(run.moves, expected.wants),
      () => partsInitial,
      (s, [move, want], i) =>
        Effect.gen(function* checked() {
          const what = `${test}: move ${String(i + 1)}, ${JSON.stringify(move)}`;
          const outcome = yield* Effect.result(moveOf(move, s));

          assert.isTrue(
            wantHeld(
              want,
              Result.isSuccess(outcome) ? Option.some(outcome.success) : Option.none(),
              Result.isFailure(outcome) && outcome.failure._tag === "refused"
                ? Option.some(outcome.failure.refused)
                : Option.none(),
            ),
            `${what}: ${wantText(want)}, got ${Formatter.format(outcome)}`,
          );

          return partsStepOf(run.free, s, move)[1];
        }),
    );

    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    ).filter((row) => row.package === PACKAGE);
    const submittedSaves = Arr.fromIterable(
      yield* db.workload.submittedSavesOf.once({ facts: {}, params: { child } }),
    );
    const strings = stringsOf(
      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
    );
    const counted = Arr.makeBy(partPlaces, (m) =>
      attempts.filter((row) => partRefOf.get(row.path) === partRefAt(m)),
    );
    const presented = Arr.sort(
      Arr.fromIterable(yield* db.workload.presentationsOf.once({ facts: {}, params: { child } })),
      Order.mapInput(Order.BigInt, (row: Readonly<{ at: bigint }>) => row.at),
    ).map((row) => partRefOf.get(row.path) ?? row.path);
    const finals = Arr.fromIterable(
      yield* db.workload.finalsOf.once({ facts: {}, params: { child } }),
    );
    const runs = Arr.fromIterable(
      yield* db.workload.testRunsOf.once({ facts: {}, params: { child } }),
    );
    const valued = (row: Readonly<{ at: bigint; path: string; stage: bigint }>) =>
      strings.some(
        (value) =>
          value.path === row.path &&
          value.stage === row.stage &&
          value.at === submittedAtOf(submittedSaves, row) &&
          value.variable === "RESPONSE",
      );

    assert.deepStrictEqual<unknown>(
      {
        attempts: counted.map((rows) => rows.length),
        final: finals.length > 0,
        presented,
        ran: runs.length > 0,
        valueless: counted.map((rows) => rows.filter((row) => !valued(row)).length),
      },
      {
        attempts: expected.state.attempts,
        final: expected.state.ended[1],
        presented: expected.state.presented.map(partRefAt),
        ran: expected.state.ended[1],
        valueless: expected.state.valueless,
      },
      `${test}: the sitting after its moves`,
    );
  });

/**
 * The application's addresses as a host gives them, for the served pair: each file, a recording
 * among them, at `media/<the hex of its SHA-256>`, and its frame page with the digest `framePage`
 * gives it in this build.
 */
const servedHost = Effect.map(
  framePage.pipe(Effect.provide(DigestService.layerWebCrypto)),
  (framed) => ({
    mediaUrlOf: (digest: { readonly toHex: () => string }) => `media/${digest.toHex()}`,
    pciFrame: { digest: framed.digest, loader: "/pci/frame.html" },
  }),
);

/**
 * The served pair at the boundary of the linear two-part test: each member's item opened as the
 * delivery opens it (`servedItemOf`, `openServedItem`), the companion materials it lists, held to
 * its document's: the first part's members list none, its first an empty
 * `qti-companion-materials-info` (reading `companion-materials-empty`), and the second part's each
 * a scientific calculator, so a host that shows a calculator exactly while the served item lists
 * one (`#plate/ui/item/contents/companion-materials.tsx`) shows item k, the first part's last,
 * without it and item k + 1, the second part's first, with it, and nothing between them.
 */
const servedPair = Effect.gen(function* served() {
  const host = yield* servedHost;
  const { suite } = yield* SuiteLogin;
  const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
  const listed = yield* Effect.forEach(partMembers, ({ path, ref }) =>
    Effect.gen(function* open() {
      const found = yield* db.workload.servedItemOf.once({
        facts: {},
        params: { package: PACKAGE, path },
      });
      const rows = Option.getOrThrowWith(
        Option.fromUndefinedOr(Arr.fromIterable(found)[0]?.item[0]),
        () => new Error(`${ref}: no item read`),
      );
      const opened = yield* openServedItem(rows, previewSeed("seed"), { readAloud: false }, host);

      return [
        ref,
        opened.item.item.content["qti-companion-materials-info"].flatMap((node) =>
          node.materials.map((material) =>
            material.kind === "calculator"
              ? `calculator ${material.calculatorType}`
              : material.kind,
          ),
        ),
      ] as const;
    }),
  );
  assert.deepStrictEqual<unknown>(
    Object.fromEntries(listed),
    {
      "part-a": [],
      "part-b": [],
      "part-c": ["calculator scientific"],
      "part-d": ["calculator scientific"],
      "part-u": [],
    },
    "each served member lists its own companion materials: none in the first part, a scientific calculator in the second",
  );
});

describe("an AI-graded essay's result relations, a templated item's take and an adaptive item's attempts, on the runner's database", () => {
  layer(movedSuiteLayer.pipe(Layer.provideMerge(suiteLayerOf("results"))), {
    excludeTestServices: true,
  })(
    "waiting, grading in the write after which nothing waits, operands, status, values and credit under a composition with rubric-score's grader",
    (it) => {
      it.effect(
        "grades an AI-graded essay pending on its draws, completes it with their replies, a declined draw pending while another is open, every draw declined unscored and final",
        (ctx) =>
          Effect.gen(function* holdEveryEssay() {
            yield* Effect.scoped(published);

            const runs = yield* Ref.make(0);
            const explored = yield* searched(
              ctx,
              explore(
                {
                  caseHang,
                  coverage: required<EssaySituation>(essaySituations, {
                    cases: mostCases,
                    sense: notesOnly,
                  }),
                  draw: drawnBy(essaySpace),
                  floor: 8,
                  kept: [],
                  literal: (c) => c.name,
                  oracle: {
                    kind: "specification",
                    name: "essayExpectedOf, the item's rules: rubric-score's contract, the owner's credit, a decline never an input",
                  },
                  shrink: completeShrink,
                  steerEvery: 8,
                  suite: "ledger/results/essay",
                },
                (row, c) =>
                  Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                    Effect.flatMap((k) =>
                      holdEssay(row, `user_ledgeressay${String(k)}`, (situation) => {
                        c.note(situation);
                      }),
                    ),
                    Effect.orDie,
                  ),
              ),
            );
            yield* Effect.log(`the essay held over ${String(explored.cases)} cases`);
          }).pipe(Effect.orDie),
      );

      it.effect(
        "holds a test's responses to its candidate sessions and its time, and reads back each move's standing",
        (ctx) =>
          Effect.gen(function* holdEveryResponse() {
            yield* Effect.scoped(published);

            const runs = yield* Ref.make(0);
            const explored = yield* onMovedClock(
              searched(
                ctx,
                explore(
                  {
                    caseHang,
                    coverage: required<ResponseSituation>(responseSituations, {
                      cases: mostCases,
                      sense: notesOnly,
                    }),
                    draw: drawnBy(responseSpace),
                    floor: 8,
                    kept: [],
                    literal: (c) => JSON.stringify(c),
                    oracle: {
                      kind: "specification",
                      name: "responseExpectedOf: inside a candidate session (QTI 3.0.1 §2.2.1), of a member shown (§2.3), arriving, by the database's stamp, within its time and the in-flight grace unless the test allows late submission (Table 7.40.3), the browser's reading deciding nothing",
                    },
                    shrink: completeShrink,
                    steerEvery: 8,
                    suite: "ledger/results/responses",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdResponse(row, `user_ledgerresp${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              ),
            );
            yield* Effect.log(`the responses held over ${String(explored.cases)} cases`);
          }).pipe(Effect.orDie),
      );

      it.effect(
        "submits the latest save admitted by the database's clock, a later one within the in-flight grace and none past it",
        (ctx) =>
          Effect.gen(function* holdEverySupersedeCase() {
            yield* Effect.scoped(published);

            const runs = yield* Ref.make(0);
            const exhausted = yield* onMovedClock(
              searched(
                ctx,
                exhaust(
                  {
                    box: "an in-time save, then a later one at each microsecond of the deadline's edge and the in-flight grace's edge and every odd second from one to one short of twice the grace past the deadline, 16 cases, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<SupersedeSituation>(supersedeSituations),
                    generator: supersedeSpace,
                    literal: (c: SupersedeCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "supersedeExpectedOf: the database is the clock; what arrives by the deadline and the in-flight grace is admitted, the latest save winning, and the end submits it (Table 7.40.3, §2.2.4)",
                    },
                    suite: "ledger/results/supersede",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdSupersede(row, `user_ledgersup${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              ),
            );
            yield* Effect.log(`the supersedes held over ${String(exhausted.cases)} cases`);
          }).pipe(Effect.orDie),
      );

      it.effect(
        "keeps each part's clock, one probe a part, equal to its time on screen up to its limit over every schedule of signs of three parts, beacons, saves, moves, pauses and out-of-order beacons, and ends a timed part by time at its run-out",
        (ctx) =>
          Effect.gen(function* holdEveryClockCase() {
            yield* Effect.scoped(published);

            const runs = yield* Ref.make(0);
            const explored = yield* onMovedClock(
              searched(
                ctx,
                explore(
                  {
                    caseHang,
                    coverage: required<ClockSituation>(clockSituations, {
                      cases: mostCases,
                      sense: notesOnly,
                    }),
                    draw: drawnBy(clockSpace),
                    floor: 12,
                    kept: [],
                    literal: (c) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "referenceClockOf: a part's time is the sitting's presence windows (windowsOfSigns: every sign of presence, a beacon's, a save's, an entry's, a move's and a resumption's alike, in commit order, a stale one adding nothing, a window never across a suspension) cut to the part's span, first sign to last (§2.8.5, spec reading part-time-on-screen), the part's start the first candidate session or the prior part's end (§5.98), its run-out the instant that time reaches its applied limit (Table 7.40.2), an end at or after it the end by time",
                    },
                    shrink: completeShrink,
                    steerEvery: 8,
                    suite: "ledger/results/clocks",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdClock(row, `user_ledgerclock${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              ),
            );
            yield* Effect.log(`the part clocks held over ${String(explored.cases)} cases`);
          }).pipe(Effect.orDie),
      );

      it.effect(
        "admits a timed part's responses and presentations by its run-out and the in-flight grace, refuses them past it, and starts the next part's clock at its end",
        () =>
          Effect.gen(function* holdEveryTimeLimit() {
            yield* Effect.scoped(published);
            yield* onMovedClock(
              Effect.forEach(limitOffsets, (offset, k) =>
                holdTimeLimit(offset, `user_ledgerlimit${String(k)}`),
              ),
            );
          }).pipe(Effect.orDie),
      );

      it.effect(
        "keeps a part's clock at its edges: a part between two beacons, an end behind a beacon, a resumption after the run-out, each part's late submission, and saves within the grace running out at max-time",
        () =>
          Effect.gen(function* holdEveryClockEdge() {
            yield* Effect.scoped(published);
            yield* onMovedClock(holdClockEdges);
          }).pipe(Effect.orDie),
      );

      it.effect(
        "refuses the candidate's end of a part below its min-time, unlocks it once the clock reaches the minimum, and admits an expected event's end below it",
        () =>
          Effect.gen(function* holdEveryMinimum() {
            yield* Effect.scoped(published);
            yield* onMovedClock(holdMinimum);
          }).pipe(Effect.orDie),
      );

      it.effect(
        "refuses each write that breaks one law of the part clock or its limit, so no law stands unwitnessed",
        () =>
          Effect.gen(function* holdEveryClockLaw() {
            yield* Effect.scoped(published);
            yield* onMovedClock(holdClockLaws);
          }).pipe(Effect.orDie),
      );

      it.effect(
        "keeps one presence window a stretch of beacons, refuses an overlap, and credits each visit from the first beacon to the last",
        (ctx) =>
          Effect.gen(function* holdEveryWindowCase() {
            yield* Effect.scoped(published);

            const runs = yield* Ref.make(0);
            const explored = yield* onMovedClock(
              searched(
                ctx,
                explore(
                  {
                    caseHang,
                    coverage: required<WindowSituation>(windowSituations, {
                      cases: mostCases,
                      sense: notesOnly,
                    }),
                    draw: drawnBy(windowSpace),
                    floor: 8,
                    kept: [],
                    literal: (c) => JSON.stringify(c),
                    oracle: {
                      kind: "specification",
                      name: "windowExpectedOf: the owner's presence design (2026-11-23), a window grown within 3 s, `[first, last + 1 µs)`, no two overlapping, only an open session's beacon putting one, each visit credited from a window's first beacon to its last within its span, cut at the sitting's next moment",
                    },
                    shrink: completeShrink,
                    steerEvery: 8,
                    suite: "ledger/results/windows",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdWindow(row, `user_ledgerwin${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              ),
            );
            yield* Effect.log(`the windows held over ${String(explored.cases)} cases`);
          }).pipe(Effect.orDie),
      );

      it.effect(
        "puts the windows the serial reference gives for any run of beacons in the order they commit, a stale reading adding nothing, and credits them by UTC day",
        (ctx) =>
          Effect.gen(function* holdEveryBeaconRun() {
            yield* Effect.scoped(published);

            const runs = yield* Ref.make(0);
            yield* onMovedClock(
              searched(
                ctx,
                explore(
                  {
                    caseHang,
                    coverage: required<BeaconSituation>(beaconSituations, {
                      cases: mostCases,
                      sense: notesOnly,
                    }),
                    draw: drawnBy(beaconRuns),
                    floor: 16,
                    kept: [],
                    literal: (run) => JSON.stringify(run),
                    oracle: {
                      kind: "second-implementation",
                      name: "windowsOfSigns and creditByDayOf: the entry and the readings in the order they commit, a reading at or before the latest adding nothing, each run whose gaps are within the grace one window, credited first sign to last and split at UTC midnights",
                    },
                    shrink: completeShrink,
                    steerEvery: 16,
                    suite: "ledger/results/beacons",
                  },
                  (run, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdBeacons(run, `user_ledgerrun${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              ),
            );
          }).pipe(Effect.orDie),
      );

      it.effect(
        "delivers item-session controls on an individual part's item refs alone, and holds every answer, presentation and end to them",
        (ctx) =>
          Effect.gen(function* holdEveryControlsCase() {
            yield* Effect.scoped(published);

            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const delivered = new Set(
              Arr.fromIterable(
                yield* db.workload.deliveredTestsOf.once({
                  facts: {},
                  params: { package: PACKAGE },
                }),
              ).map((row) => row.path),
            );
            assert.deepStrictEqual<unknown>(
              [
                CONTROLS_TEST,
                SIMULTANEOUS_VALIDATED_TEST,
                SIMULTANEOUS_UNLIMITED_TEST,
                PART_VALIDATED_TEST,
              ].map((path) => [path, delivered.has(path)]),
              [
                [CONTROLS_TEST, true],
                [SIMULTANEOUS_VALIDATED_TEST, false],
                [SIMULTANEOUS_UNLIMITED_TEST, false],
                [PART_VALIDATED_TEST, false],
              ],
              'validate-responses and max-attempts 0 delivered on an individual part\'s item ref alone (Table 7.19.7: "only applicable when the item is in a qti-test-part with individual submission mode")',
            );

            const runs = yield* Ref.make(0);
            const explored = yield* searched(
              ctx,
              explore(
                {
                  caseHang,
                  coverage: required<ControlsSituation>(controlsSituations, {
                    cases: controlsSteered,
                    sense: notesOnly,
                  }),
                  draw: aimed(controlsSpace, controlsAims),
                  floor: controlsFloor,
                  kept: [],
                  literal: (c) => JSON.stringify(c),
                  oracle: {
                    kind: "specification",
                    name: "controlsExpectedOf: validate-responses holds the candidate's answer alone to the word minimum its pattern-mask states (Table 7.19.7, §2.2.4), max-attempts 0 takes an attempt after each (Table 7.19.1), the end submits every presented member in progress unvalidated and none never presented (Tables 7.19.6, 5.115)",
                  },
                  shrink: completeShrink,
                  steerEvery: 8,
                  suite: "ledger/results/controls",
                },
                (row, c) =>
                  Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                    Effect.flatMap((k) =>
                      holdControls(row, `user_ledgerctl${String(k)}`, (situation) => {
                        c.note(situation);
                      }),
                    ),
                    Effect.orDie,
                  ),
              ),
            );
            yield* Effect.log(`the controls held over ${String(explored.cases)} cases`);
          }).pipe(Effect.orDie),
      );

      it.effect(
        "derives each item session's control from its stage or the nearest scope of its test, and what it takes and shows from its state",
        (ctx) =>
          Effect.gen(function* holdEveryShowingCase() {
            yield* Effect.scoped(published);

            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const delivered = new Set(
              Arr.fromIterable(
                yield* db.workload.deliveredTestsOf.once({
                  facts: {},
                  params: { package: PACKAGE },
                }),
              ).map((row) => row.path),
            );
            assert.isTrue(
              delivered.has(SHOWING_TEST),
              "show-feedback and show-solution at a part, a section and an item ref delivered",
            );

            const runs = yield* Ref.make(0);
            const exhausted = yield* searched(
              ctx,
              exhaust(
                {
                  box: "every sitting of the showing and untimed tests with any of its members answered in document order, ended or not: 20 cases, each on a fresh child",
                  caseHang,
                  coverage: requiredInSpace<ShowingSituation>(showingSituations),
                  generator: showingSpace,
                  literal: (c: ShowingCase) => c.name,
                  oracle: {
                    kind: "specification",
                    name: "showingCheckpointsOf and showsOfWant, the showing rule: each setting the nearest scope's, else QTI's default (§7.19); open while attempts remain, closed at an item's last under max-attempts above 0, or at the end, which ends every presented member's attempt (Table 7.19.1, §2.2.4); feedback while open, else show-feedback; marks once feedback shows or closed; the solution once closed under show-solution (Tables 7.19.2, 7.19.4); no review once closed under allow-review false (Table 7.19.3); an individual part's members never withheld (Table 5.159.5)",
                  },
                  suite: "ledger/results/showing",
                },
                (row, c) =>
                  Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                    Effect.flatMap((k) =>
                      holdShowing(row, `user_ledgershow${String(k)}`, (situation) => {
                        c.note(situation);
                      }),
                    ),
                    Effect.orDie,
                  ),
              ),
            );
            yield* Effect.log(`the showings held over ${String(exhausted.cases)} cases`);
          }).pipe(Effect.orDie),
      );

      it.effect(
        "withholds a simultaneous part's results while a later part runs, never an individual part's or another sitting's, and shows them once the sitting's last part ends",
        () =>
          Effect.gen(function* holdResultsAfterTheTest() {
            yield* Effect.scoped(published);

            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const calls = yield* gradedCalls;
            const child = "user_ledgerwithheld";
            const sitting = { child, stage: toSittingKey(1n) };
            const accepted = (outcome: { readonly _tag: string }, what: string) => {
              assert.strictEqual(outcome._tag, "accepted", `${PARTS_FREE_TEST}: ${what}`);
            };
            const readStage = (stage: bigint) =>
              Effect.gen(function* read() {
                const rows = Arr.fromIterable(
                  yield* db.workload.sessionsOf.once({ facts: {}, params: { child } }),
                ).filter((row) => row.stage === stage);
                const facts = yield* Effect.all(
                  rows.map((row) =>
                    sessionFactsOf(row.control).pipe(Effect.map((f) => [row.path, f] as const)),
                  ),
                );

                return new Map(facts);
              });
            const read = readStage(sitting.stage);
            const ended = { child, stage: toSittingKey(2n) };

            accepted(
              yield* db.workload.takeSitting.once({
                facts: {},
                params: { ...ended, package: PACKAGE, path: PARTS_FREE_TEST, seed: DECISION },
              }),
              "an earlier sitting of the same child, taken",
            );
            accepted(
              yield* db.workload.startTest.once({
                facts: {},
                params: { ...ended, item: "part-a" },
              }),
              "the earlier sitting, started",
            );
            accepted(
              yield* calls.endPart({ ...ended, by: "candidate", part: "second" }),
              "the earlier sitting, ended through its last part",
            );
            const first = partMembers.find(({ ref }) => ref === "part-a")?.path ?? "";

            accepted(
              yield* db.workload.takeSitting.once({
                facts: {},
                params: { ...sitting, package: PACKAGE, path: PARTS_FREE_TEST, seed: DECISION },
              }),
              "the take",
            );
            accepted(
              yield* db.workload.startTest.once({
                facts: {},
                params: { ...sitting, item: "part-a" },
              }),
              "the start at part-a",
            );
            accepted(
              yield* db.workload.saveTestItem.once({
                facts: {},
                params: {
                  ...sitting,
                  given: toBrowserReading(1n),
                  item: "part-a",
                  ...(yield* cellRowsOf(partTextOf(0, "saved"))),
                  ...(yield* saveAnchorOf(
                    db.workload.answerInputs.once({
                      facts: {},
                      params: { child, item: "part-a", stage: sitting.stage },
                    }),
                  )),
                },
              }),
              "part-a saved in the simultaneous first part",
            );

            const open = (yield* read).get(first);
            assert.isTrue(
              open?.session.during ?? false,
              "part-a, open in its simultaneous part, waits for the test's end",
            );
            assert.deepStrictEqual(
              open === undefined ? undefined : reviewShowsOf(open),
              Option.some({ feedback: false, marks: false, solution: false }),
              "nothing of part-a's results, not even feedback, while its part is open",
            );
            accepted(
              yield* calls.endPart({ ...sitting, by: "candidate", part: "first" }),
              "the first part's end",
            );

            const during = yield* read;
            assertThat<Iterable<string>>(
              [...during].filter(([, facts]) => facts.session.during).map(([path]) => path),
              multisetOf<string>(
                partMembers.filter(({ part }) => part === "first").map(({ path }) => path),
              ),
              "withheld exactly the members of the simultaneous first part",
            );
            for (const [path, facts] of during) {
              if (facts.session.during) {
                assert.isTrue(facts.session.closed, `${path}: closed by its part's end`);
                assert.deepStrictEqual(
                  reviewShowsOf(facts),
                  Option.some({ feedback: false, marks: false, solution: false }),
                  `${path}: nothing of its results while the second part is still to come`,
                );
              }
            }
            const other = yield* readStage(ended.stage);
            assert.strictEqual(other.size, partMembers.length, "the other sitting's members read");
            for (const [path, facts] of other) {
              assert.isFalse(
                facts.session.during,
                `${path}: the child's other sitting has ended, whatever this one does`,
              );
            }

            const item = { child, stage: toSittingKey(3n) };
            accepted(
              yield* db.workload.stageFacts.once({
                facts: {
                  insert: {
                    ItemStage: rowsOf("ItemStage", [
                      { ...item, package: PACKAGE, path: first, seed: DECISION },
                    ]),
                    StageControl: rowsOf("StageControl", [
                      {
                        ...item,
                        allowReview: true,
                        maxAttempts: 1n,
                        showFeedback: false,
                        showSolution: false,
                        validateResponses: false,
                      },
                    ]),
                  },
                },
                params: {},
              }),
              "an item stage of part-a's document, begun while the sitting is taken",
            );
            const staged = yield* readStage(item.stage);
            assert.strictEqual(staged.size, 1, "the item stage's one session");
            assert.isTrue(staged.has(first), "the item stage's session, of part-a's document");
            const stagedFacts = staged.get(first);
            assert.isFalse(
              stagedFacts?.session.during ?? true,
              "an item stage is no test's member, whatever sitting of the same document runs",
            );
            assert.deepStrictEqual(
              stagedFacts === undefined ? undefined : reviewShowsOf(stagedFacts),
              Option.some({ feedback: true, marks: true, solution: false }),
              "the item stage, open before its first attempt, shows its feedback and marks as its control says (Table 7.19.1), none withheld",
            );

            accepted(
              yield* calls.endPart({ ...sitting, by: "candidate", part: "second" }),
              "the last part's end, the sitting's",
            );

            const after = yield* read;
            assert.strictEqual(after.size, partMembers.length, "every member read after the end");
            for (const [path, facts] of after) {
              assert.isFalse(facts.session.during, `${path}: the sitting has ended`);
              assert.isTrue(facts.session.closed, `${path}: closed by the end`);
              assert.isTrue(
                Option.exists(reviewShowsOf(facts), (shows) => shows.marks),
                `${path}: its marks show once the sitting's last part has ended`,
              );
            }
            assert.isTrue(
              after.get(first)?.session.attempts === 1n,
              "part-a's save submitted at its part's end, its one attempt",
            );
          }).pipe(Effect.orDie),
      );

      it.effect(
        "refuses a save of a member never shown, and submits and grades every shown member at a simultaneous part's end",
        (ctx) =>
          Effect.gen(function* holdEveryShownCase() {
            yield* Effect.scoped(published);

            const runs = yield* Ref.make(0);
            const exhausted = yield* searched(
              ctx,
              exhaust(
                {
                  box: "every run of none to three presentations and saves of the shown test's open essay, then its end, 15 cases, each on a fresh child",
                  caseHang,
                  coverage: requiredInSpace<ShownSituation>(shownSituations),
                  generator: shownSpace,
                  literal: (c: ShownCase) => c.name,
                  oracle: {
                    kind: "specification",
                    name: "shownExpectedOf: a save is of a member shown (§2.2.1, §2.3), the end of a simultaneous part submits every shown member and none never shown (Tables 5.159.5, 7.19.6, 5.115), and every attempt the end writes is graded in its write and final (Results Reporting Table 2.7.7), its sitting final and awaiting no evaluation (ended and not final)",
                  },
                  suite: "ledger/results/shown",
                },
                (row, c) =>
                  Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                    Effect.flatMap((k) =>
                      holdShown(row, `user_ledgershown${String(k)}`, (situation) => {
                        c.note(situation);
                      }),
                    ),
                    Effect.orDie,
                  ),
              ),
            );
            yield* Effect.log(`the shown members held over ${String(exhausted.cases)} cases`);
          }).pipe(Effect.orDie),
      );

      it.effect(
        'refuses an end that leaves its sitting settled with no SittingFinal row, naming "Unfinal ended" alone, and one that turns it final with no test outcome run, naming "Final has its run" alone, stores the graded end\'s, and refuses a run after it, naming "Final at its run" alone',
        () =>
          Effect.gen(function* holdUnfinalEnd() {
            yield* Effect.scoped(published);

            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const programs = storedProgramsOf(db);
            const sitting = { child: "user_ledgerunfinal", stage: toSittingKey(1n) };
            const taken = yield* db.workload.takeSitting.once({
              facts: {},
              params: { ...sitting, package: PACKAGE, path: SHOWN_TEST, seed: DECISION },
            });
            assert.strictEqual(taken._tag, "accepted", "the sitting, as the take writes it");
            const entered = yield* db.workload.startTest.once({
              facts: {},
              params: { ...sitting, item: MEMBER },
            });
            assert.strictEqual(entered._tag, "accepted", "the entry");

            const call = { ...sitting, part: "part" };
            const read = Effect.flatMap(
              db.workload.endInputs.once({ facts: {}, params: call }),
              (rows) =>
                Option.match(Arr.head(Arr.fromIterable(rows)), {
                  onNone: () => Effect.die("no sitting of user_ledgerunfinal"),
                  onSome: (row) => Effect.succeed(Option.some(row)),
                }),
            );
            const unfinal = yield* Effect.flip(
              endPartGraded(
                {
                  read,
                  write: (params) =>
                    db.workload.endPartUnfinal.once({
                      facts: {},
                      params: { ...call, ...params, by: "candidate", next: [] },
                    }),
                },
                programs,
              ),
            );
            assert.isTrue(
              unfinal._tag === "refused" && refusedAlone(unfinal.refused, "Unfinal ended"),
              `the end with no final stratum: ${Formatter.format(unfinal)}`,
            );

            const unrun = yield* Effect.flip(
              endPartGraded(
                {
                  read,
                  write: (params) =>
                    db.workload.endPartGraded.once({
                      facts: {},
                      params: {
                        ...call,
                        ...params,
                        by: "candidate",
                        next: [],
                        run: [],
                        runFields: [],
                        runMultiples: [],
                        runOrdereds: [],
                        runSingles: [],
                      },
                    }),
                },
                programs,
              ),
            );
            assert.isTrue(
              unrun._tag === "refused" && refusedAlone(unrun.refused, "Final has its run"),
              `the end turning final with no test outcome run: ${Formatter.format(unrun)}`,
            );

            const ended = yield* endPartGraded(
              {
                read,
                write: (params) =>
                  db.workload.endPartGraded.once({
                    facts: {},
                    params: { ...call, ...params, by: "candidate", next: [] },
                  }),
              },
              programs,
            );
            assert.strictEqual(ended._tag, "accepted", "the graded end, its final stratum with it");

            const rerun = yield* Effect.flip(
              db.workload.runAfterFinal.once({ facts: {}, params: sitting }),
            );
            assert.isTrue(
              rerun._tag === "refused" && refusedAlone(rerun.refused, "Final at its run"),
              `a test outcome run after the sitting turned final: ${Formatter.format(rerun)}`,
            );
          }).pipe(Effect.orDie),
      );

      it.effect(
        "presents the member an entry names, any in a nonlinear part and the one the candidate is on in a linear part",
        (ctx) =>
          Effect.gen(function* holdEveryEntryCase() {
            yield* Effect.scoped(published);

            const runs = yield* Ref.make(0);
            const exhausted = yield* searched(
              ctx,
              exhaust(
                {
                  box: "every walk of up to three entries of the shown test and the linear tests, each at one of its members, at no member or where its candidate left it, ending at the first the rule does not accept, a suspension between each two, then a save of the member entered at: 116 cases, each on a fresh child",
                  caseHang,
                  coverage: requiredInSpace<EntrySituation>(entrySituations),
                  generator: entrySpace,
                  literal: (c: EntryCase) => c.name,
                  oracle: {
                    kind: "specification",
                    name: "entryExpectedOf: an entry presents the member it names, any in a nonlinear part (Table 5.159.4: free to navigate to any item), in a linear part only in member order (Table 5.159.4: each item in turn), moving on submitting in an individual part alone (Table 5.159.5), and a save of it is accepted (§2.2.1, §2.3)",
                  },
                  suite: "ledger/results/entries",
                },
                (row, c) =>
                  Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                    Effect.flatMap((k) =>
                      holdEntry(row, `user_ledgerentry${String(k)}`, (situation) => {
                        c.note(situation);
                      }),
                    ),
                    Effect.orDie,
                  ),
              ),
            );
            yield* Effect.log(`the entries held over ${String(exhausted.cases)} cases`);
          }).pipe(Effect.orDie),
      );

      it.effect(
        "delivers a test's and its parts' rubric blocks, refusing a section's and a printed variable, and serves each structure's candidate blocks in document order",
        () =>
          Effect.gen(function* holdTestRubrics() {
            yield* Effect.scoped(published);

            const host = yield* servedHost;
            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const delivered = new Set(
              Arr.fromIterable(
                yield* db.workload.deliveredTestsOf.once({
                  facts: {},
                  params: { package: PACKAGE },
                }),
              ).map((row) => row.path),
            );
            assert.deepStrictEqual<unknown>(
              [
                RUBRIC_TEST,
                RUBRIC_SCORER_ROOT_TEST,
                RUBRIC_ROOT_ONLY_TEST,
                RUBRIC_OTHER_VIEWS_TEST,
                RUBRIC_SECTION_TEST,
                RUBRIC_SECTION_TWIN,
                RUBRIC_PRINTED_TEST,
                RUBRIC_PRINTED_TWIN,
              ].map((path) => [path, delivered.has(path)]),
              [
                [RUBRIC_TEST, true],
                [RUBRIC_SCORER_ROOT_TEST, true],
                [RUBRIC_ROOT_ONLY_TEST, true],
                [RUBRIC_OTHER_VIEWS_TEST, true],
                [RUBRIC_SECTION_TEST, false],
                [RUBRIC_SECTION_TWIN, true],
                [RUBRIC_PRINTED_TEST, false],
                [RUBRIC_PRINTED_TWIN, true],
              ],
              "a test's and a part's rubric delivered; a section's, and a printed test outcome, refused, each twin without it delivered (reading test-rubric-on-entry)",
            );

            /**
             * The test the call names as opening its rubric reads it, none where it shows the
             * candidate no rubric block, and each structure's rubric opened from it.
             *
             * @param path - The test's document.
             * @param readAloud - Whether the candidate reads aloud.
             */
            const servedOf = (path: string, readAloud: boolean) =>
              Effect.gen(function* served() {
                const found = yield* db.workload.servedTestOf.once({
                  facts: {},
                  params: { package: PACKAGE, path },
                });
                const rows = Arr.fromIterable(found).flatMap((row) => row.test);

                return {
                  rows,
                  rubrics: (yield* Effect.forEach(rows, (row) =>
                    openTestRubrics(row, { readAloud }, host),
                  )).flat(),
                };
              });
            /**
             * What each served structure is: its instance, its structure, its outcomes and its
             * document's path.
             *
             * @param rubrics - The served rubrics.
             */
            const shapeOf = (rubrics: readonly ServedRubric[]) =>
              rubrics.map(({ instance, outcomes, structure, test }) => ({
                instance,
                outcomes,
                path: test.document,
                structure,
              }));

            const rubric = yield* servedOf(RUBRIC_TEST, true);
            assert.deepStrictEqual<unknown>(
              shapeOf(rubric.rubrics),
              [
                {
                  instance: "rubric.0",
                  outcomes: {},
                  path: RUBRIC_TEST,
                  structure: { kind: "test" },
                },
                {
                  instance: "rubric.1",
                  outcomes: {},
                  path: RUBRIC_TEST,
                  structure: { identifier: "Z", kind: "test-part" },
                },
                {
                  instance: "rubric.2",
                  outcomes: {},
                  path: RUBRIC_TEST,
                  structure: { identifier: "A", kind: "test-part" },
                },
              ],
              "the test, then each part that shows the candidate a block, in document order, Z before A, Z once for its two blocks; M, whose one block is the proctor's, shows the candidate none (implementation guide §4.6.1, information model §5.160.1)",
            );
            const pictureAddress = `media/${createHash("sha256").update("the rule's picture").digest("hex")}`;
            assert.deepStrictEqual<unknown>(
              rubric.rubrics.map(({ configuration, supports }) => ({
                assets: Object.fromEntries(configuration.assets),
                catalog: [...supports.catalog],
                readAloud: supports.readAloud,
              })),
              Array.from({ length: 3 }, () => ({
                assets: {
                  [RUBRIC_PICTURE]: { address: pictureAddress, kind: "served" },
                  [RUBRIC_WITHHELD]: { kind: "withheld" },
                },
                catalog: [],
                readAloud: Option.some("computer-read-aloud"),
              })),
              "the picture the policy serves addressed by the SHA-256 of its bytes, the one it withholds withheld, and a read-aloud candidate's computer-read-aloud reading type alone, no catalog support: read-aloud plays the host's speech of each said sentence, never a spoken card (AfA PNP, information model §5.29)",
            );

            const scorerRoot = (yield* servedOf(RUBRIC_SCORER_ROOT_TEST, false)).rubrics;
            assert.deepStrictEqual<unknown>(
              scorerRoot.map(({ supports }) => ({
                catalog: [...supports.catalog],
                readAloud: Option.isSome(supports.readAloud),
              })),
              Array.from({ length: 2 }, () => ({ catalog: [], readAloud: false })),
              "a candidate with no read-aloud need is served no spoken support",
            );
            assert.deepStrictEqual<unknown>(
              shapeOf(scorerRoot),
              [
                {
                  instance: "rubric.0",
                  outcomes: {},
                  path: RUBRIC_SCORER_ROOT_TEST,
                  structure: { identifier: "B", kind: "test-part" },
                },
                {
                  instance: "rubric.1",
                  outcomes: {},
                  path: RUBRIC_SCORER_ROOT_TEST,
                  structure: { identifier: "C", kind: "test-part" },
                },
              ],
              "a root that holds a scorer's block alone shows the candidate no test structure; its parts' candidate blocks are served",
            );

            assert.deepStrictEqual<unknown>(
              shapeOf((yield* servedOf(RUBRIC_ROOT_ONLY_TEST, false)).rubrics),
              [
                {
                  instance: "rubric.0",
                  outcomes: {},
                  path: RUBRIC_ROOT_ONLY_TEST,
                  structure: { kind: "test" },
                },
              ],
              "a test whose root alone shows the candidate a block is read and served that block",
            );
            const otherViews = yield* servedOf(RUBRIC_OTHER_VIEWS_TEST, false);
            assert.deepStrictEqual<unknown>(
              { read: otherViews.rows.length, rubrics: otherViews.rubrics },
              { read: 0, rubrics: [] },
              "a test whose blocks are all for other views reads no row of its document and serves nothing",
            );
            const none = yield* servedOf(RUBRIC_SECTION_TWIN, false);
            assert.deepStrictEqual<unknown>(
              { read: none.rows.length, rubrics: none.rubrics },
              { read: 0, rubrics: [] },
              "a delivered test that shows the candidate no rubric block reads no row of its document and serves nothing",
            );
          }).pipe(Effect.orDie),
      );

      it.effect(
        "delivers a shuffling section of item refs in its sitting's own drawn order, the same at every resumption, and no other shuffle",
        (ctx) =>
          Effect.gen(function* holdEveryShuffleRun() {
            yield* Effect.scoped(published);

            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const delivered = new Set(
              Arr.fromIterable(
                yield* db.workload.deliveredTestsOf.once({
                  facts: {},
                  params: { package: PACKAGE },
                }),
              ).map((row) => row.path),
            );
            assert.deepStrictEqual<unknown>(
              [
                SHUFFLED_TEST,
                SHUFFLED_INDIVIDUAL_TEST,
                SHUFFLED_MIXED_TEST,
                SHUFFLED_FREE_TEST,
                SHUFFLED_LOOSE_TEST,
                SHUFFLED_NESTED_TEST,
                SHUFFLED_FIXED_TEST,
                SHUFFLED_EXTENDED_TEST,
                SHUFFLED_MARKUP_TEST,
              ].map((path) => [path, delivered.has(path)]),
              [
                [SHUFFLED_TEST, true],
                [SHUFFLED_INDIVIDUAL_TEST, true],
                [SHUFFLED_MIXED_TEST, true],
                [SHUFFLED_FREE_TEST, true],
                [SHUFFLED_LOOSE_TEST, true],
                [SHUFFLED_NESTED_TEST, false],
                [SHUFFLED_FIXED_TEST, false],
                [SHUFFLED_EXTENDED_TEST, false],
                [SHUFFLED_MARKUP_TEST, false],
              ],
              "a shuffle delivered over a section of item refs alone, none fixed, its ordering extended by no element (§5.98)",
            );

            const runs = yield* Ref.make(0);
            yield* searched(
              ctx,
              explore(
                {
                  caseHang,
                  coverage: required<ShuffleSituation>(shuffleSituations, {
                    cases: 24,
                    sense: notesOnly,
                  }),
                  draw: drawnBy(shuffleRuns),
                  floor: 6,
                  kept: [],
                  literal: (run) => JSON.stringify(run),
                  oracle: {
                    kind: "specification",
                    name: "shuffledOrderOf: a shuffling section presents its members in ascending HMAC-SHA-256 under the sitting's decision seed over ordering, package and item ref (§5.98.1, plate's keyed digest), in turn and never back (Table 5.159.4, §2.8.2)",
                  },
                  shrink: completeShrink,
                  steerEvery: 8,
                  suite: "ledger/results/shuffle",
                },
                (run, c) =>
                  Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                    Effect.flatMap((k) =>
                      holdShuffle(run, `user_ledgershuffle${String(k)}`, (situation) => {
                        c.note(situation);
                      }),
                    ),
                    Effect.orDie,
                  ),
              ),
            );
          }).pipe(Effect.orDie),
      );

      it.effect(
        "takes a test's sitting whose taken sittings the application guards, every write of it under the guard read once",
        (ctx) =>
          Effect.gen(function* holdEveryGuardedTake() {
            yield* Effect.scoped(published);

            const runs = yield* Ref.make(0);
            const exhausted = yield* searched(
              ctx,
              exhaust(
                {
                  box: "a guarded take of the untimed test, once, and twice, its guard true and then false, each on a fresh child",
                  caseHang,
                  coverage: requiredInSpace<GuardedTakeSituation>(guardedTakeSituations),
                  generator: guardedTakeSpace,
                  literal: (c: GuardedTakeCase) => c.name,
                  oracle: {
                    kind: "specification",
                    name: "the take writes what its taken named when it began: an item session in the initial state per member (§2.2.1), each with its start record (Start of every session); the application's guard decides only whether it takes",
                  },
                  suite: "ledger/results/guarded-take",
                },
                (row, c) =>
                  Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                    Effect.flatMap((k) =>
                      holdGuardedTake(row, `user_ledgerguard${String(k)}`, (situation) => {
                        c.note(situation);
                      }),
                    ),
                    Effect.orDie,
                  ),
              ),
            );
            yield* Effect.log(`the guarded takes held over ${String(exhausted.cases)} cases`);
          }).pipe(Effect.orDie),
      );

      it.effect(
        "refuses a save whose session took an attempt since its admission read it, answered as stale and never admitted again; the save that skips the stale check is killed",
        () =>
          Effect.gen(function* holdStaleSave() {
            yield* Effect.scoped(published);

            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const calls = yield* gradedCalls;
            const programs = storedProgramsOf(db);
            const given = toBrowserReading(1n);

            /**
             * A sitting of the controls test on a fresh child, entered at its unlimited member
             * (`max-attempts` 0), whose session takes an attempt after each.
             *
             * @param child - The child.
             * @returns The sitting.
             */
            const sittingOf = (child: string) =>
              Effect.gen(function* begin() {
                const sitting = { child, stage: toSittingKey(1n) };
                const taken = yield* db.workload.takeSitting.once({
                  facts: {},
                  params: { ...sitting, package: PACKAGE, path: CONTROLS_TEST, seed: DECISION },
                });
                assert.strictEqual(taken._tag, "accepted", `${child}: taken`);

                const started = yield* db.workload.startTest.once({
                  facts: {},
                  params: { ...sitting, item: ESSAY_REF },
                });
                assert.strictEqual(
                  started._tag,
                  "accepted",
                  `${child}: started at the unlimited member`,
                );

                return sitting;
              });

            /**
             * A save whose first read is followed by an answer of the same member, as a
             * concurrent call commits it, and how many reads it took.
             *
             * @param child - The child.
             * @param anchorAtWrite - The mutant: anchor the write on a read made at the write,
             *   not on the read the admission judged.
             * @returns The save's outcome and its reads.
             */
            const interleaved = (child: string, anchorAtWrite: boolean) =>
              Effect.gen(function* interleave() {
                const sitting = yield* sittingOf(child);
                const reads = yield* Ref.make(0);
                const answerRead = Effect.map(
                  db.workload.answerInputs.once({
                    facts: {},
                    params: { ...sitting, item: ESSAY_REF },
                  }),
                  (rows) => Arr.head(Arr.fromIterable(rows)),
                );
                const saved = yield* saveSitting(
                  {
                    read: Effect.tap(answerRead, () =>
                      Effect.flatMap(
                        Ref.getAndUpdate(reads, (k) => k + 1),
                        (k) =>
                          k === 0
                            ? Effect.map(
                                calls.answer(
                                  { ...sitting, given, item: ESSAY_REF, next: [] },
                                  {
                                    kind: "posted",
                                    values: stringResponse("an answer of three words"),
                                  },
                                ),
                                (answered) => {
                                  assert.strictEqual(
                                    answered._tag,
                                    "accepted",
                                    `${child}: the concurrent answer, past the draft's word minimum`,
                                  );
                                },
                              )
                            : Effect.void,
                      ),
                    ),
                    write: (params) =>
                      Effect.flatMap(
                        anchorAtWrite
                          ? saveAnchorOf(
                              db.workload.answerInputs.once({
                                facts: {},
                                params: { ...sitting, item: ESSAY_REF },
                              }),
                            )
                          : Effect.succeed({
                              savedFirst: params.savedFirst,
                              savedOn: params.savedOn,
                            }),
                        (anchor) =>
                          db.workload.saveTestItem.once({
                            facts: {},
                            params: { ...sitting, given, item: ESSAY_REF, ...params, ...anchor },
                          }),
                      ),
                  },
                  stringResponse("a draft"),
                  programs,
                );

                return { reads: yield* Ref.get(reads), saved } as const;
              });

            const expected = {
              laws: ["Saved on its session's latest attempt"],
              reads: 1,
              saved: "stale",
            };
            const verdictOf = (outcome: Effect.Success<ReturnType<typeof interleaved>>) => ({
              laws: outcome.saved._tag === "stale" ? outcome.saved.laws : [],
              reads: outcome.reads,
              saved: outcome.saved._tag,
            });
            const held = yield* interleaved("user_ledgerstalesave", false);
            assert.deepStrictEqual<unknown>(
              verdictOf(held),
              expected,
              "the save is refused as stale, answered as such after its one read, and never admitted again",
            );

            const mutant = yield* interleaved("user_ledgerstalesavemutant", true);
            assert.notDeepEqual<unknown>(
              verdictOf(mutant),
              expected,
              "the save that skips the stale check stores what its stale read admitted, and is killed",
            );
          }).pipe(Effect.orDie),
      );

      it.effect(
        "ends a sitting whose shown member was never answered in one write, the one end whoever ends it, and the sitting is final, awaiting no evaluation",
        () =>
          Effect.gen(function* holdEndUnanswered() {
            yield* Effect.scoped(published);

            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const calls = yield* gradedCalls;
            const child = "user_ledgerendunanswered";
            const sitting = { child, stage: toSittingKey(1n) };
            const taken = yield* db.workload.takeSitting.once({
              facts: {},
              params: { ...sitting, package: PACKAGE, path: SHOWING_TEST, seed: DECISION },
            });
            assert.strictEqual(taken._tag, "accepted", "taken");

            const started = yield* db.workload.startTest.once({
              facts: {},
              params: { ...sitting, item: MEMBER },
            });
            assert.strictEqual(started._tag, "accepted", "started, its member shown");

            const ended = yield* calls.endPart({ ...sitting, by: "candidate", part: "part" });
            assert.deepStrictEqual(
              { kind: ended._tag, standing: "reads" in ended ? standingsOf(ended.reads) : [] },
              { kind: "accepted", standing: ["final"] },
              "the end and its grade, one write, final",
            );

            const awaiting = Arr.fromIterable(
              yield* db.workload.awaitingEvaluationsOf.once({ facts: {}, params: { child } }),
            );
            assert.deepStrictEqual(awaiting, [], "nothing awaits evaluation");
          }).pipe(Effect.orDie),
      );

      it.effect(
        "delivers a test of two parts in document order: each part ended in turn by the move out of it, its members closed with it, a linear part never stepped back in, and the calculator served on the second part's items alone",
        (ctx) =>
          Effect.gen(function* holdEveryPartsCase() {
            yield* Effect.scoped(published);

            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const delivered = new Set(
              Arr.fromIterable(
                yield* db.workload.deliveredTestsOf.once({
                  facts: {},
                  params: { package: PACKAGE },
                }),
              ).map((row) => row.path),
            );
            assert.deepStrictEqual<unknown>(
              [PARTS_TEST, PARTS_FREE_TEST].map((path) => [path, delivered.has(path)]),
              [
                [PARTS_TEST, true],
                [PARTS_FREE_TEST, true],
              ],
              'a test of two parts delivered, its parts in document order (§5.98: "The sequence starts with the first item of the first section of the first test part")',
            );
            assert.deepStrictEqual<unknown>(
              [
                PARTS_TIMED_TEST,
                PARTS_LATE_TEST,
                ROOT_PARTS_TEST,
                TIMED_TEST,
                ZERO_TEST,
                PARTS_ZERO_TEST,
                MIN_TEST,
                MIN_MAX_TEST,
                MIN_OVER_TEST,
                MIN_LONG_TEST,
                PARTS_MIN_TEST,
              ].map((path) => [path, delivered.has(path)]),
              [
                [PARTS_TIMED_TEST, true],
                [PARTS_LATE_TEST, true],
                [ROOT_PARTS_TEST, false],
                [TIMED_TEST, true],
                [ZERO_TEST, false],
                [PARTS_ZERO_TEST, false],
                [MIN_TEST, true],
                [MIN_MAX_TEST, true],
                [MIN_OVER_TEST, false],
                [MIN_LONG_TEST, false],
                [PARTS_MIN_TEST, true],
              ],
              "a multi-part test's limits stand on its parts (Table 7.40, 'Parents: ... TestPart'), so one timed on each part is delivered and one timed at its root is not (spec reading root-limit-multi-part); a one-part test's root limit times its part (§7.40); and a max-time of 0, a limit of no time, on its root or a part, is not delivered (spec reading max-time-zero), and a min-time is, but past its scope's max-time or longestMaxTime (spec reading min-time-floor)",
            );
            yield* servedPair;

            const runs = yield* Ref.make(0);
            yield* searched(
              ctx,
              explore(
                {
                  caseHang,
                  coverage: required<PartsSituation>(partsSituations, {
                    cases: mostCases,
                    sense: notesOnly,
                  }),
                  draw: aimed(partsRuns, partsAims),
                  floor: Math.ceil(mostCases / 4),
                  kept: [],
                  literal: (run) => JSON.stringify(run),
                  oracle: {
                    kind: "specification",
                    name: "partsModelOf: one sequence of parts in document order (§5.98), each item in turn and never back in a linear part (Table 5.159.4), an individual linear part's item closed at its move on and a skip its one attempt with no response (Tables 7.19.1, 7.19.6, §5.115), a simultaneous part's shown items submitted at its end (Table 5.159.5), nothing of an ended part presented or saved (§5.79, Table 7.19.3), outcome processing once the sitting has ended (§5.102)",
                  },
                  shrink: completeShrink,
                  steerEvery: 16,
                  suite: "ledger/results/parts",
                },
                (run, c) =>
                  Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                    Effect.flatMap((k) =>
                      holdParts(run, `user_ledgerparts${String(k)}`, (situation) => {
                        c.note(situation);
                      }),
                    ),
                    Effect.orDie,
                  ),
              ),
            );
          }).pipe(Effect.orDie),
      );
    },
  );
});

describe("the part clock's budget, on a copy of the result database no long-lived session holds", () => {
  layer(movedSuiteLayer.pipe(Layer.provideMerge(measuredLayerOf("clock_budget"))), {
    excludeTestServices: true,
  })("every call on a session of its own, so the measurer is the copy's one backend", (it) => {
    it.effect(
      "signs, rolls and resumes reading every relation by key, by the same statements and plans however long the sitting's history, however many other children and earlier sittings",
      () =>
        Effect.gen(function* holdTheClockBudget() {
          yield* onSuiteSession(Effect.scoped(published));
          yield* holdClockBudget;
        }).pipe(Effect.orDie),
    );

    it.effect(
      "ends a part of a test with min-times in the same tuples, however long its history, however many earlier sittings",
      () =>
        Effect.gen(function* holdTheMinimumBudget() {
          yield* onSuiteSession(Effect.scoped(published));
          yield* holdMinimumBudget;
        }).pipe(Effect.orDie),
    );

    it.effect(
      "probes the clock's head under advice that names one of its indexes at every insert and move of a clocked relation, as the copy's catalog installs each of its fourteen guards",
      () => holdHeadAdvice.pipe(Effect.orDie),
    );
  });
});

describe("a sign's reads of the windows' key, on a copy of the result database of its own", () => {
  layer(movedSuiteLayer.pipe(Layer.provideMerge(measuredLayerOf("windows_turn"))), {
    excludeTestServices: true,
  })("every call on a session of its own, so the measurer is the copy's one backend", (it) => {
    it.effect(
      "hold at a hundred and one windows to their count at five, a moved window's prior probed in one descent of the index its equalities lead",
      () =>
        Effect.gen(function* windowsTurn() {
          yield* onSuiteSession(Effect.scoped(published));
          yield* holdWindowsTurn;
        }).pipe(Effect.orDie),
    );
  });
});
