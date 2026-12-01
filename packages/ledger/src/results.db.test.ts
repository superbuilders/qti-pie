/**
 * The test runtime's result relations on a migrated database, under a composition that registers
 * rubric-score's grader (`#ledger/test/result-level.ts`), every answer, end and evaluation graded
 * in TypeScript in its own write (`#ledger/test/graded-calls.ts`: the clocked read, the pure grade
 * of `@qti-pie/processing`, and one graded write), each held to a decision table written apart from
 * the code. It runs wherever a lane names its lease (pantry's `QTI_PIE_PG_*`), on the lease's
 * result database, where the ledger's global setup generates and installs the composition
 * (`#ledger/test/result-install.ts`), and is skipped elsewhere, as every database suite is.
 *
 * An AI-graded essay ({@link essayCases}): its answer graded pending on its draws' evaluations
 * (`ApplicationDemand`, `PendingApplication`), each draw's reply recorded by the evaluator's write,
 * which completes the grade in the same statement once nothing waits, and a decline, which is no
 * input, leaving the attempt pending (2026-11-26).
 *
 * A test's responses (`startTest`, `saveTestItem`, `suspendTest`, and the end), held to their table
 * ({@link responseExpectedOf}): a save lies inside a candidate session, so one before the sitting's
 * first, after its suspension or after its end is refused by "Inside a candidate session" (QTI
 * 3.0.1 §2.2.1); and a save in a timed one arrives, by the database's stamp, within its time and
 * the in-flight grace past it, so one arriving past the grace is refused by "Response in time",
 * unless the test allows late submission (Table 7.40.3, `allow-late-submission`), whatever the
 * browser's reading of when it was given says, a reading a day ahead of the stamp included, which
 * no law holds to it (`BrowserReading`). Every program reads back its sitting's standing,
 * which the table holds after each move. And the latest save admitted is what the end submits: a
 * save superseding an in-time one 1.5 s past the deadline is submitted, and one 11 s past it is
 * refused, so the in-time one is ({@link supersedeExpectedOf}). And a candidate session is charged
 * up to its last sign of presence (its start, a beacon, a presentation, a response), never a closed
 * tab's time: a pause, which carries a beacon, to the pause, a session suspended after a closed tab
 * to its last beacon, even across its deadline, and one whose last sign is past its deadline is
 * refused its suspension ({@link presenceExpectedOf}).
 *
 * And a sitting's presence windows (`beaconTest`, served on the database's clock), held to their
 * table ({@link windowExpected}): a beacon within 3 s of the sitting's latest window grows it, one
 * past the grace opens a window of its own, a window overlapping another is refused by Presence's
 * key and one from its end admitted, half-open, and a question visit is credited from the first
 * beacon to the last, cut at a suspension and never charged a closed tab's tail (`PresentTime`,
 * `LastPresence`). And any run of up to twelve beacons, in order or not, across a UTC midnight or
 * not, leaves the windows, the visit's present time by day and the last beacon a serial reference
 * gives ({@link windowsOfReadings}, {@link creditByDayOf}).
 *
 * Each family whose verdict turns on time (the responses, the supersedes, the presences, the
 * windows and the beacon runs) runs over a moved clock (`#ledger/test/result-clock.ts`): its case
 * states the instant of every call, each stamp and each reading of the database's clock, so no
 * real time between its statements, however loaded the machine, moves a verdict, and no case
 * sleeps. Every other family runs the statements `grizzle generate` compiled, the ones an
 * application runs.
 *
 * And a test's item-session controls (`presentItem`, `saveTestItem`, an answer, and the end),
 * held to their table ({@link controlsExpectedOf}):
 * validate-responses and max-attempts 0 are delivered on an individual part's item ref alone ("only
 * applicable when the item is in a qti-test-part with individual submission mode", Table 7.19.7),
 * never on a simultaneous part's ref or a part's own control; a validated member refuses its
 * candidate's invalid answer, and nothing else is held to it (no other member's answer, no save, no
 * presentation, not the end, §2.2.4); an unlimited member takes an attempt after each (Table
 * 7.19.1); and the end submits, unvalidated, every presented member whose attempt is in progress,
 * and none never presented (Tables 7.19.6, 5.115).
 *
 * And a simultaneous part's shown members (`presentItem`, `saveTestItem`, the end), held to
 * their table ({@link shownExpectedOf}): a save of a member never presented is refused by "Shown
 * before saved" and stores nothing (§2.2.1, §2.3), the end submits every presented member from its
 * latest save or at its defaults and none never presented, each attempt graded in the end's own
 * write, so the sitting is final at its end.
 *
 * And a shuffling section's sittings (`takeSitting`, `startFirstTest`, `resumeLastTest`,
 * `presentItem`, `suspendTest`),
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
 * first, `resumeLastTest` where its candidate left it, `suspendTest`, `saveTestItem`), held to
 * their table ({@link entryExpectedOf}): an entry presents the member it names, the last presented
 * or else the first for a resumed one, any in a nonlinear part, and in a linear part only one whose
 * every member before it was presented ("Linear in order"), and in an individual one the one the
 * candidate is on at a resumption ("In turn", moving on submitting only there); a name of no member
 * enters nothing; and a save of the member entered at is accepted.
 */
import type { SittingKeyValue } from "#ledger/keys.ts";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { drawn as drawnBy, exhaust, explore } from "@bjornpagen/testing/explore";
import { required, requiredInSpace } from "@bjornpagen/testing/features";
import type { Gen } from "@bjornpagen/testing/gen";
import { array, boolean, constant, element, int, oneOf, shuffled } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { createHmac } from "node:crypto";
import { publicationRowsOf } from "#ledger/publication.ts";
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
} from "effect";
import { toReplyScore } from "#ledger/evaluations.ts";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import { operatorTagPrefix } from "#ledger/registry/operators.ts";
import { reviewShowsOf, sessionFactsOf } from "#ledger/served-item.ts";
import type { ReviewShows, SessionControl } from "#ledger/served-item.ts";
import { saveSitting } from "#ledger/grading/save.ts";
import { gradedCallsOf, programsOfPackage, saveAnchorOf } from "#ledger/test/graded-calls.ts";
import { submitSitting } from "#ledger/grading/submit.ts";
import { rowsOf as cellRowsOf, valuesOf } from "#ledger/value-cells.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import type { QtiSingle } from "#ledger/scalars.ts";
import { toBrowserReading } from "#ledger/sittings.ts";
import { inFlightGraceMicros, presenceGraceMicros } from "#ledger/delivery.ts";
import type { LedgerLawName } from "#ledger/laws.ts";
import { MovedSuite, movedSuiteLayer, onMovedClock } from "#ledger/test/result-clock.ts";
import { lease, SuiteLogin, suiteLayerOf } from "#ledger/test/result-suite.ts";
import { grader, ResultLevel, rubricUse } from "#ledger/test/result-level.ts";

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

/**
 * Each test's own timeout, which no run of its work reaches: its search's cases and its setup at
 * the case guard, so a loaded machine finishes the search and only a hung case stops it (vitest's
 * 60 s cut the essay's search at its third case under a load of hundreds).
 */
const searchTimeout = Duration.toMillis(Duration.times(caseHang, mostCases + 1));

const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

const PACKAGE = "ledger-result-proof";

const SHORT = "items/short.xml";

const OTHER = "items/other.xml";

const UNTIMED_TEST = "untimed.xml";

const TIMED_TEST = "timed.xml";

const LATE_TEST = "late.xml";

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
 * case enters at and then saves: the end alone (`endTest`, no close) attempts
 * nothing, so a save of it after the end reaches the laws, where a save of a member the end closed
 * finds no open item session and writes nothing; and a save before the first candidate session is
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
 * A text entry, which a save records and nothing here grades: each test's members.
 *
 * @param identifier - The item's identifier.
 */
const textEntryXml = (identifier: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body>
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
 * The test of inherited item-session controls: one individual, nonlinear part, whose own control
 * states max-attempts 1 and show-solution true; in it an outer section, whose control states
 * show-feedback true, holding {@link MEMBER}, whose own control states show-feedback and
 * show-solution false, then {@link SAVED}, under no control of its own, then an inner section,
 * whose control states show-feedback false, holding {@link MEMBER_REF}, under none, and
 * {@link DRAFT_REF}, whose own states max-attempts 0. Each setting in force is the nearest scope's
 * that writes it (§7.19), so MEMBER is shown by its own, SAVED by the outer section's feedback and
 * the part's solution, MEMBER_REF by the inner section's feedback over the outer's, and DRAFT_REF
 * takes an attempt after each.
 */
const showingTestXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="showing" title="showing"><qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="individual"><qti-item-session-control max-attempts="1" show-solution="true"/><qti-assessment-section identifier="outer" title="outer" visible="true"><qti-item-session-control show-feedback="true"/>${refXml(MEMBER, SHORT, '<qti-item-session-control show-feedback="false" show-solution="false"/>')}${refXml(SAVED, OTHER, "")}<qti-assessment-section identifier="inner" title="inner" visible="true"><qti-item-session-control show-feedback="false"/>${refXml(MEMBER_REF, MEMBER_MIN, "")}${refXml(DRAFT_REF, DRAFT_MIN, '<qti-item-session-control max-attempts="0"/>')}</qti-assessment-section></qti-assessment-section></qti-test-part>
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
  submission: "individual" | "simultaneous" = "simultaneous",
) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="part" navigation-mode="linear" submission-mode="${submission}"><qti-assessment-section identifier="section" title="section" visible="true">${content}</qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

const shuffledContent = `<qti-ordering shuffle="true"/>${shuffledMembers.map(({ path, ref }) => refXml(ref, path, "")).join("")}`;

const shuffledTestXml = shuffledSectionXmlOf("shuffled", shuffledContent);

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
);

const shuffledNestedTestXml = shuffledSectionXmlOf(
  "shuffled-nested",
  `<qti-ordering shuffle="true"/>${refXml(MEMBER, SHORT, "")}<qti-assessment-section identifier="inner" title="inner" visible="true">${refXml(SAVED, OTHER, "")}</qti-assessment-section>`,
);

const shuffledFixedTestXml = shuffledSectionXmlOf(
  "shuffled-fixed",
  `<qti-ordering shuffle="true"/><qti-assessment-item-ref identifier="${MEMBER}" href="${SHORT}" fixed="true"/>${refXml(SAVED, OTHER, "")}`,
);

const shuffledExtendedTestXml = shuffledSectionXmlOf(
  "shuffled-extended",
  `<qti-ordering shuffle="true"><by:rank xmlns:by="urn:example:ordering"/></qti-ordering>${refXml(MEMBER, SHORT, "")}${refXml(SAVED, OTHER, "")}`,
);

const shuffledMarkupTestXml = shuffledSectionXmlOf(
  "shuffled-markup",
  `<qti-ordering shuffle="true"><span>by rank</span></qti-ordering>${refXml(MEMBER, SHORT, "")}${refXml(SAVED, OTHER, "")}`,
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
 * The tests: untimed; timed, an hour, allowing no late submission (Table 7.40.3: "Default =
 * false"); and timed, allowing it.
 */
const tests = [
  [UNTIMED_TEST, testXml("untimed", "")],
  [TIMED_TEST, testXml("timed", '<qti-time-limits max-time="3600"/>')],
  [LATE_TEST, testXml("late", '<qti-time-limits max-time="3600" allow-late-submission="true"/>')],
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
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${PACKAGE}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="short" type="imsqti_item_xmlv3p0" href="${SHORT}"><file href="${SHORT}"/></resource><resource identifier="other" type="imsqti_item_xmlv3p0" href="${OTHER}"><file href="${OTHER}"/></resource>${[ESSAY_MIN, MEMBER_MIN, DRAFT_MIN, OPEN, ESSAY].map(itemResource).join("")}${[ESSAY_ANSWERED_TEST, ESSAY_ENDED_TEST].map((path) => testResource(path, [ESSAY_ITEM])).join("")}${tests.map(([path]) => testResource(path, ["short", "other"])).join("")}${controlTests.map(([path]) => testResource(path, ["essay-min", "member-min", "draft-min", "other"])).join("")}${testResource(SHOWING_TEST, ["short", "other", "member-min", "draft-min"])}${testResource(SHOWN_TEST, ["short", OPEN_REF])}${testResource(LINEAR_TEST, ["short", "other"])}${testResource(LINEAR_TOGETHER_TEST, ["short", "other"])}${[SHUFFLED_TEST, SHUFFLED_INDIVIDUAL_TEST, SHUFFLED_MIXED_TEST, SHUFFLED_FREE_TEST].map((path) => testResource(path, sixMembers)).join("")}${[SHUFFLED_LOOSE_TEST, SHUFFLED_NESTED_TEST, SHUFFLED_FIXED_TEST, SHUFFLED_EXTENDED_TEST, SHUFFLED_MARKUP_TEST].map((path) => testResource(path, ["short", "other"])).join("")}</resources></manifest>`;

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
]);

/**
 * The one package's {@link documents} as the import reads them, the tree its publish stores and its
 * programs compile from, each element at the `start` it is stored at.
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

    return yield* readPackage(dir, PACKAGE);
  }),
);

/**
 * The one package's {@link documents}, published through the suite's login.
 */
const published = Effect.gen(function* publish() {
  const { suite } = yield* SuiteLogin;
  const rows = yield* publicationRowsOf(yield* suiteRead);
  const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
  const outcome = yield* db.workload.publish.once({
    facts: { insert: rows.insert },
    params: { package: rows.package },
  });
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
const refusedBy = (refused: g.BrokenLaws, ...names: readonly LedgerLawName[]) =>
  refusedLawsOf(refused).some(({ law }) => names.some((name) => law.entry.name === name));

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
 * The essay table's cases, written from the item's rules: a blank essay scores 0 with no draw, an
 * essay with a response waits on both draws, a reply answers its draw, and a decline answers
 * nothing (2026-11-26: a decline is never a grade's input).
 */
const essayCases = [
  {
    evaluations: [],
    mode: "answer",
    name: "a blank answer, scored 0 with no draw",
    response: "  ",
  },
  { evaluations: [], mode: "submit", name: "a blank essay ended, scored 0", response: "<p> </p>" },
  {
    evaluations: [],
    mode: "answer",
    name: "an answer waiting on both draws",
    response: "A push.",
  },
  {
    evaluations: [{ draw: 1, kind: "reply", score: 1 }],
    mode: "answer",
    name: "one draw replied, the other still waiting",
    response: "A push.",
  },
  {
    evaluations: [
      { draw: 1, kind: "reply", score: 1 },
      { draw: 2, kind: "reply", score: 2 },
    ],
    mode: "answer",
    name: "both draws replied: graded on the greater, full credit",
    response: "A push.",
  },
  {
    evaluations: [
      { draw: 2, kind: "reply", score: 1 },
      { draw: 1, kind: "reply", score: 0.5 },
    ],
    mode: "submit",
    name: "an ended essay's draws replied out of order: partial credit, the sitting final",
    response: "A push to the left.",
  },
  {
    evaluations: [
      { draw: 1, kind: "decline" },
      { draw: 2, kind: "reply", score: 2 },
    ],
    mode: "submit",
    name: "a declined draw stays pending, so the ended sitting is not final",
    response: "A push.",
  },
  {
    evaluations: [
      { draw: 1, kind: "decline" },
      { draw: 1, kind: "reply", score: 0 },
      { draw: 2, kind: "reply", score: 0 },
    ],
    mode: "answer",
    name: "a declined draw asked again and replied: no credit",
    response: "A push.",
  },
] as const satisfies readonly EssayCase[];

const essaySpace: Gen<EssayCase> = element(essayCases);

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
 * The essay table.
 *
 * @param c - The case.
 */
const essayExpectedOf = (c: EssayCase): EssayExpected => {
  if (c.response.replaceAll(/<[^>]*>/gu, "").trim() === "") {
    return {
      credit: Option.some("none"),
      final: c.mode === "submit",
      pending: [],
      score: Option.some(0),
      status: "final",
    };
  }

  const replied = new Map<1 | 2, number>();
  for (const evaluation of c.evaluations) {
    if (evaluation.kind === "reply") {
      replied.set(evaluation.draw, evaluation.score);
    }
  }
  const pending = ([1, 2] as const).filter((n) => !replied.has(n));
  const score = pending.length === 0 ? Option.some(Math.max(...replied.values())) : Option.none();

  return {
    credit: score.pipe(Option.map((value) => essayCreditOf(value))),
    final: c.mode === "submit" && Option.isSome(score),
    pending,
    score,
    status: Option.isSome(score) ? "final" : "pendingResponseProcessing",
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
    const calls = yield* gradedCallsOf(yield* suiteRead);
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

      const ended = yield* calls.submit(sitting);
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
      if (evaluation.kind === "decline") {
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
 * A sitting's submit over a case's moved Db: its end, graded, as the suite's submit makes it
 * (`#ledger/test/graded-calls.ts`), each call at the instant the case last stated.
 *
 * @param db - The case's runner Db over the moved clock.
 * @param programs - The compiled programs of the package's documents.
 * @param sitting - The sitting.
 */
const movedSubmit = (
  db: ClockedDb["db"],
  programs: ReturnType<typeof programsOfPackage>,
  sitting: Readonly<{ child: string; stage: SittingKeyValue }>,
) =>
  submitSitting(
    {
      read: Effect.flatMap(db.workload.submitInputs.once({ facts: {}, params: sitting }), (rows) =>
        Option.match(Arr.head(Arr.fromIterable(rows)), {
          onNone: () => Effect.die(`no sitting of ${sitting.child}`),
          onSome: Effect.succeed,
        }),
      ),
      write: (params) =>
        db.workload.submitGraded.once({ facts: {}, params: { ...sitting, ...params } }),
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
 * When a response case's save is given: before the sitting's first candidate session, in its open
 * one, after its suspension, or after its end.
 */
type When = "unstarted" | "open" | "suspended" | "ended";

/**
 * A response case's timing, its save arriving at an instant of the moved clock it states: an
 * untimed sitting; or a timed one, its save arriving within its time (in time), at the last
 * microsecond of the in-flight grace past a deadline at its session's beginning (in flight), within
 * that grace with a browser's reading a microsecond past the deadline (which decides nothing), or
 * at the microsecond after the grace (arrived late); or at that microsecond where the test allows
 * late submission; or an untimed sitting's save whose browser reading runs a day ahead of the
 * database's stamp, a skewed clock, which no law holds to the stamp (`BrowserReading`), so it is
 * admitted, where the parent's "Given before" refused it.
 */
type Timing =
  | "untimed"
  | "inTime"
  | "inFlight"
  | "givenLate"
  | "givenAhead"
  | "arrivedLate"
  | "lateAllowed";

type ResponseCase = Readonly<{ name: string; when: When; timing: Timing }>;

/**
 * Each timing's test, its first budget (none for an untimed sitting), when its save arrives, the
 * database's stamp, and the save's `given`, the browser's reading, each from its candidate
 * session's beginning, all in microseconds.
 */
const timings = {
  arrivedLate: {
    arrives: inFlightGraceMicros + 1n,
    given: 0n,
    remaining: Option.some(0n),
    test: TIMED_TEST,
  },
  givenAhead: {
    arrives: oneSecond,
    given: 86_400_000_000n,
    remaining: Option.none<bigint>(),
    test: UNTIMED_TEST,
  },
  givenLate: { arrives: oneSecond, given: 1n, remaining: Option.some(0n), test: TIMED_TEST },
  inFlight: {
    arrives: inFlightGraceMicros,
    given: 0n,
    remaining: Option.some(0n),
    test: TIMED_TEST,
  },
  inTime: {
    arrives: oneSecond,
    given: 0n,
    remaining: Option.some(3_600_000_000n),
    test: TIMED_TEST,
  },
  lateAllowed: {
    arrives: inFlightGraceMicros + 1n,
    given: 1n,
    remaining: Option.some(0n),
    test: LATE_TEST,
  },
  untimed: { arrives: oneSecond, given: 0n, remaining: Option.none<bigint>(), test: UNTIMED_TEST },
} as const satisfies Record<
  Timing,
  Readonly<{ arrives: bigint; given: bigint; remaining: Option.Option<bigint>; test: string }>
>;

/**
 * A save in the open candidate session, under the timing `timing`.
 *
 * @param timing - The case's timing.
 */
const openCase = (timing: Timing): ResponseCase => ({
  name: `a save ${timing}, in the open session`,
  timing,
  when: "open",
});

/**
 * An untimed sitting's save at the moment `when`, outside its open candidate session.
 *
 * @param when - When the save is given.
 */
const closedCase = (when: Exclude<When, "open">): ResponseCase => ({
  name: `an untimed sitting's save, ${when}`,
  timing: "untimed",
  when,
});

/**
 * Every response case: each timing of a save in the open candidate session, and an untimed
 * sitting's save before, between and after its candidate sessions.
 */
const responseCases = [
  openCase("untimed"),
  openCase("inTime"),
  openCase("inFlight"),
  openCase("givenLate"),
  openCase("givenAhead"),
  openCase("arrivedLate"),
  openCase("lateAllowed"),
  closedCase("unstarted"),
  closedCase("suspended"),
  closedCase("ended"),
] as const;

const responseSpace: Gen<ResponseCase> = element(responseCases);

/**
 * What the table expects of a save: accepted, or refused, naming one of the laws it breaks, each by
 * the relation or check its refusal names.
 */
type ResponseExpected =
  | Readonly<{ kind: "accepted" }>
  | Readonly<{ kind: "unchanged" }>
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

  return c.timing === "arrivedLate"
    ? { kind: "refused", laws: ["Response in time"] }
    : { kind: "accepted" };
};

/**
 * The situations the responses' space must reach.
 */
const responseSituations = [
  "accepted in the open session",
  "accepted past its deadline: late submission allowed",
  "accepted though the browser read it past its deadline: the database's stamp decides",
  "accepted though the browser's reading runs ahead of the database's stamp: no law relates the two clocks",
  "refused: Inside a candidate session",
  "unchanged: a save after the end, its member submitted",
  "refused: before the sitting's first candidate session",
  "refused: Response in time",
  "standing: open",
  "standing: suspended",
  "standing: final",
  "an unchanged move reads back its standing",
] as const;

type ResponseSituation = (typeof responseSituations)[number];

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
 * saved"), a timed entry with the case's first budget, then suspended, or ended as the case says,
 * an attempt of {@link MEMBER}, presented, before the end, which nothing grades, so the ended
 * sitting waits on it and is not final; then a save of {@link SAVED} with no value, arriving and
 * given the case's times from the session's beginning, held to the table, and every move's
 * `standing` read-back to the sitting's standing after it. Every instant is the moved clock's: the
 * take at {@link clockStart}, the entry a second after it, each move between it and the save a
 * tenth of a second after the one before.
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
    const programs = programsOfPackage(yield* suiteRead);
    const timing = timings[c.timing];
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: timing.test, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    const began = clockStart + oneSecond;
    if (c.when !== "unstarted") {
      const entered = Option.isSome(timing.remaining)
        ? yield* at(
            began,
            db.workload.startTimedTest.once({
              facts: {},
              params: { ...sitting, item: SAVED, remaining: timing.remaining.value },
            }),
          )
        : yield* at(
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
        db.workload.presentItem.once({
          facts: {},
          params: { ...sitting, item: MEMBER },
        }),
      );
      assert.strictEqual(shown._tag, "accepted", `${c.name}: the member presented`);

      const ended = yield* at(began + 3n * tenth, movedSubmit(db, programs, sitting));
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

    const values = yield* cellRowsOf(new Map());
    const given = toBrowserReading(c.when === "unstarted" ? 1n : began + timing.given);
    const saved = yield* Effect.result(
      at(
        began + timing.arrives,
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
    if (want.kind === "refused") {
      assert.isTrue(
        Result.isFailure(saved) &&
          saved.failure._tag === "refused" &&
          refusedBy(saved.failure.refused, ...want.laws),
        `${c.name}: refused by one of ${want.laws.join(", ")}, got ${Formatter.format(saved)}`,
      );
      if (c.when === "unstarted") {
        note("refused: before the sitting's first candidate session");
      } else if (c.timing === "arrivedLate") {
        note("refused: Response in time");
      } else {
        note("refused: Inside a candidate session");
      }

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
    if (c.timing === "lateAllowed") {
      note("accepted past its deadline: late submission allowed");
    } else if (c.timing === "givenLate") {
      note("accepted though the browser read it past its deadline: the database's stamp decides");
    } else if (c.timing === "givenAhead") {
      note(
        "accepted though the browser's reading runs ahead of the database's stamp: no law relates the two clocks",
      );
    } else {
      note("accepted in the open session");
    }
  });

/**
 * A text a controls case gives: two words, short of {@link wordMinimum}, or five, within it.
 */
const controlTexts = { long: "A push moves the cart.", short: "A push." } as const;

type ControlText = keyof typeof controlTexts;

/**
 * An item ref of the controls test a case acts on: every member but {@link SAVED}, which no case
 * presents.
 */
type ControlRef = typeof MEMBER_REF | typeof ESSAY_REF | typeof DRAFT_REF;

/**
 * A move of a controls case in the sitting's open candidate session: a presentation of a member, a
 * save of a text, or an answer of one, each only of a member presented before it, as "In turn"
 * requires of an attempt.
 */
type ControlMove =
  | Readonly<{ kind: "present"; ref: ControlRef }>
  | Readonly<{ kind: "save" | "answer"; ref: ControlRef; text: ControlText }>;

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

const present = (ref: ControlRef): ControlMove => ({ kind: "present", ref });

const save = (ref: ControlRef, text: ControlText): ControlMove => ({ kind: "save", ref, text });

const answer = (ref: ControlRef, text: ControlText): ControlMove => ({ kind: "answer", ref, text });

/**
 * Every controls case: each moves through the controls test's open session, then ends it, the
 * start presenting {@link MEMBER_REF}.
 */
const controlsCases = [
  { moves: [], name: "the start alone" },
  {
    moves: [
      present(ESSAY_REF),
      answer(ESSAY_REF, "short"),
      answer(ESSAY_REF, "long"),
      answer(ESSAY_REF, "long"),
    ],
    name: "the essay answered short, then long twice",
  },
  {
    moves: [answer(MEMBER_REF, "short"), answer(MEMBER_REF, "long")],
    name: "the member answered short, then long",
  },
  {
    moves: [present(DRAFT_REF), save(DRAFT_REF, "short"), present(ESSAY_REF)],
    name: "the draft saved short and left",
  },
  {
    moves: [present(ESSAY_REF), answer(ESSAY_REF, "long"), save(ESSAY_REF, "short")],
    name: "the essay answered, then saved short",
  },
  {
    moves: [present(ESSAY_REF), save(ESSAY_REF, "short"), answer(ESSAY_REF, "long")],
    name: "the essay saved short, then answered",
  },
  {
    moves: [
      present(DRAFT_REF),
      answer(DRAFT_REF, "short"),
      answer(DRAFT_REF, "long"),
      save(DRAFT_REF, "short"),
    ],
    name: "the draft answered short, then long, then saved short",
  },
  {
    moves: [
      present(ESSAY_REF),
      save(ESSAY_REF, "short"),
      present(DRAFT_REF),
      present(ESSAY_REF),
      answer(ESSAY_REF, "short"),
      answer(MEMBER_REF, "short"),
    ],
    name: "the essay saved short, left and returned to, answered short; the member answered short",
  },
] as const satisfies readonly ControlsCase[];

const controlsSpace: Gen<ControlsCase> = element(controlsCases);

/**
 * What the table holds of each member: whether its item ref's own control sets validate-responses
 * true, and whether it sets max-attempts 0 (QTI 3.0.1 Tables 7.19.7 and 7.19.1).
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
 * An attempt's response as the table states it: its text, or NULL where the end submitted the
 * member at its default.
 */
type SubmittedText = ControlText | "default";

/**
 * What a controls move answers: a write accepted; a save of a session that takes no other attempt
 * writes nothing, `unchanged`; an answer to one reads no session, `closed`; and an answer its
 * validated member's admission refuses (§7.19.7), `refused`, each of the last two writing nothing.
 */
type ControlOutcome = "accepted" | "closed" | "refused" | "unchanged";

type ControlsExpected = Readonly<{
  moves: readonly ControlOutcome[];
  attempts: Readonly<Record<ControlRef | typeof SAVED, readonly SubmittedText[]>>;
}>;

/**
 * A member's state as the controls' table folds a case's moves: whether it was presented, its
 * attempts' texts, its latest save, and whether that save came after its last attempt.
 */
interface MemberState {
  readonly attempts: SubmittedText[];
  latest: Option.Option<ControlText>;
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
 * The controls' table, a fold over the case's moves of each member's state (presented, its
 * attempts, its latest save, and whether that save came after its last attempt):
 *
 * - A presentation is accepted, and submits nothing: "navigation" in a nonlinear part moves the
 *   candidate, and an attempt ends "only ... in direct response to a user action or in response to
 *   some expected event, such as the end of a test" (§2.2.4), a submission.
 * - A member takes a response while its attempt is in progress: under max-attempts 1, until its one
 *   attempt (Table 7.19.1; "Once in the closed state the values of the response variables are
 *   fixed", §2.2.1), and under max-attempts 0, always ("A value of 0 indicates no limit"). A save
 *   or an answer of a member that takes none writes nothing.
 * - An answer is the candidate's submission: a validated member's is accepted only where its text is
 *   valid ("the candidates are not allowed to submit the item until they have provided valid
 *   responses for all interactions", Table 7.19.7), and an unvalidated member's whatever its text
 *   (tier (b) of admission holds only under validate-responses). A save is no submission, and is
 *   never held to it.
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
  const moves = c.moves.map((move): ControlOutcome => {
    const member = state[move.ref];
    if (move.kind === "present") {
      member.presented = true;

      return "accepted";
    }

    if (!takes(move.ref)) {
      return move.kind === "save" ? "unchanged" : "closed";
    }

    if (move.kind === "save") {
      member.latest = Option.some(move.text);
      member.since = true;

      return "accepted";
    }

    if (controlsOf[move.ref].validated && move.text === "short") {
      return "refused";
    }

    member.attempts.push(move.text);
    member.since = false;

    return "accepted";
  });
  const closed = (ref: ControlRef): readonly SubmittedText[] => {
    const member = state[ref];
    if (!member.presented) {
      return member.attempts;
    }

    if (member.attempts.length === 0) {
      return [Option.getOrElse(member.latest, (): SubmittedText => "default")];
    }

    return controlsOf[ref].unlimited && member.since
      ? [...member.attempts, Option.getOrElse(member.latest, (): SubmittedText => "default")]
      : member.attempts;
  };

  return {
    attempts: {
      [DRAFT_REF]: closed(DRAFT_REF),
      [ESSAY_REF]: closed(ESSAY_REF),
      [MEMBER_REF]: closed(MEMBER_REF),
      [SAVED]: [],
    },
    moves,
  };
};

/**
 * The situations the controls' space must reach.
 */
const controlsSituations = [
  "a validated member's short answer writes nothing",
  "a validated member's valid answer is accepted",
  "an unvalidated member's short answer is accepted",
  "an unlimited member answered again",
  "a limited member's second answer writes nothing",
  "a limited member's save after its attempt writes nothing",
  "a presentation submits nothing",
  "the end submits a short save unvalidated",
  "the end submits an unlimited member saved since its last attempt",
  "the end submits a presented member at its defaults",
  "the end submits nothing of a member never presented",
] as const;

type ControlsSituation = (typeof controlsSituations)[number];

/**
 * The situations a case reaches, read from its moves and the table's verdicts.
 *
 * @param c - The case.
 * @param expected - The table's verdicts.
 */
const controlsSituationsOf = (c: ControlsCase, expected: ControlsExpected) => {
  const reached = new Set<ControlsSituation>([
    "the end submits nothing of a member never presented",
  ]);
  const answered = new Map<ControlRef, number>();
  for (const [i, move] of c.moves.entries()) {
    const verdict = expected.moves[i];
    if (move.kind === "present") {
      reached.add("a presentation submits nothing");
    } else if (move.kind === "answer") {
      const before = answered.get(move.ref) ?? 0;
      if (verdict === "accepted") {
        answered.set(move.ref, before + 1);
        reached.add(
          controlsOf[move.ref].validated
            ? "a validated member's valid answer is accepted"
            : "an unvalidated member's short answer is accepted",
        );
        if (before > 0) {
          reached.add("an unlimited member answered again");
        }
      } else if (!controlsOf[move.ref].unlimited && before > 0) {
        reached.add("a limited member's second answer writes nothing");
      } else {
        reached.add("a validated member's short answer writes nothing");
      }
    } else if (verdict === "unchanged") {
      reached.add("a limited member's save after its attempt writes nothing");
    }
  }
  for (const ref of [MEMBER_REF, ESSAY_REF, DRAFT_REF] as const) {
    const attempts = expected.attempts[ref];
    const ends = attempts.length - (answered.get(ref) ?? 0);
    if (ends > 0 && attempts.at(-1) === "default") {
      reached.add("the end submits a presented member at its defaults");
    } else if (ends > 0 && (answered.get(ref) ?? 0) > 0) {
      reached.add("the end submits an unlimited member saved since its last attempt");
    } else if (ends > 0) {
      reached.add("the end submits a short save unvalidated");
    }
  }

  return [...reached];
};

/**
 * One controls case: a fresh child's sitting of the controls test, taken by the test runtime's own
 * take (`takeSitting`), entered, which presents {@link MEMBER_REF}; then each move through the test
 * runtime's own programs, its outcome held to the table, and the child's attempts after a
 * presentation held to be the attempts before it; then the end, graded in its write (the graded
 * calls' `submit`), and every member's attempts, in their order, held to the table, each by the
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
    for (const situation of controlsSituationsOf(c, expected)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const calls = yield* gradedCallsOf(yield* suiteRead);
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

    for (const [i, move] of c.moves.entries()) {
      const want = expected.moves[i];
      const what = `${c.name}: move ${String(i + 1)}, ${move.kind} ${move.ref}${move.kind === "present" ? "" : ` ${move.text}`}`;
      if (move.kind === "present") {
        const before = yield* attemptCount;
        const presented = yield* db.workload.presentItem.once({
          facts: {},
          params: { ...sitting, item: move.ref },
        });
        assert.strictEqual(presented._tag, want, what);
        assert.strictEqual(yield* attemptCount, before, `${what}: submits nothing`);
      } else {
        const responses = stringResponse(controlTexts[move.text]);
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
        assert.strictEqual(outcome._tag, want, what);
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

    const ended = yield* calls.submit(sitting);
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
    const textOf = (value: string): SubmittedText => {
      if (value === controlTexts.long) {
        return "long";
      }

      if (value === controlTexts.short) {
        return "short";
      }

      return assert.fail(`${c.name}: an attempt of ${value}`);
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

          return held.length === 0 ? "default" : textOf(Option.getOrThrow(Arr.head(held)).value);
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
 * Every shown case: each moves the open essay through the shown test's open session, then
 * ends it, the start presenting {@link MEMBER}.
 */
const shownCases = [
  { moves: [], name: "the essay never presented" },
  { moves: ["save"], name: "the essay saved before it is presented" },
  { moves: ["present"], name: "the essay presented and left blank" },
  {
    moves: ["save", "present", "save"],
    name: "the essay saved before it is presented, then presented and saved",
  },
] as const satisfies readonly ShownCase[];

const shownSpace: Gen<ShownCase> = element(shownCases);

/**
 * What the shown table holds of a case: each move's verdict, each member's attempts after the end
 * (its saved text, or `default` where the end submitted it unsaved), each attempt's status, and
 * whether the sitting is final.
 */
type ShownExpected = Readonly<{
  moves: readonly ("accepted" | "refused")[];
  attempts: Readonly<Record<typeof MEMBER | typeof OPEN_REF, readonly ("saved" | "default")[]>>;
  statuses: Readonly<Record<typeof MEMBER | typeof OPEN_REF, readonly string[]>>;
  final: boolean;
  awaiting: boolean;
}>;

/**
 * The shown table, a fold over the case's moves of whether the essay was presented and whether it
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
  let presented = false;
  let saved = false;
  const moves = c.moves.map((move): "accepted" | "refused" => {
    if (move === "present") {
      presented = true;

      return "accepted";
    }

    if (!presented) {
      return "refused";
    }

    saved = true;

    return "accepted";
  });

  return {
    attempts: {
      [MEMBER]: ["default"],
      [OPEN_REF]: presented ? [saved ? "saved" : "default"] : [],
    },
    awaiting: false,
    final: true,
    moves,
    statuses: {
      [MEMBER]: ["final"],
      [OPEN_REF]: presented ? ["final"] : [],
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
 * The situations a case reaches, read from the table's verdicts.
 *
 * @param expected - The table's verdicts.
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
 * test runtime's own programs (`presentItem`, `saveTestItem`), its outcome held to the table, a
 * refused save to name "Shown before saved" and to leave the essay with no save; then the end,
 * graded in its write (the graded calls' `submit`), and each member's attempts, their statuses, the
 * sitting's finality and whether it awaits evaluation (`AwaitingEvaluation`, held equal to the
 * `UnsettledSitting` it replaces) held to the table.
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
    const calls = yield* gradedCallsOf(yield* suiteRead);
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
        const presented = yield* db.workload.presentItem.once({
          facts: {},
          params: { ...sitting, item: OPEN_REF },
        });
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
      db.workload.unsettledSittingsOf.once({ facts: {}, params: { child } }),
      (rows) => Arr.fromIterable(rows).some((row) => row.stage === sitting.stage),
    );
    assert.isFalse(yield* awaitingNow, `${c.name}: an open sitting awaits no evaluation`);

    const ended = yield* calls.submit(sitting);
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
      `${c.name}: an ended sitting awaits evaluation exactly where it holds an attempt not final (UnsettledSitting), the definition AwaitingEvaluation replaces`,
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
 * Every entry case.
 */
const entryCases = [
  {
    entries: [enteredAt(MEMBER), enteredAt(OPEN_REF)],
    name: "a nonlinear sitting resumed at its essay",
    test: SHOWN_TEST,
  },
  {
    entries: [enteredAt(OPEN_REF)],
    name: "a nonlinear sitting started at its essay",
    test: SHOWN_TEST,
  },
  {
    entries: [resumedEntry],
    name: "a nonlinear sitting started where it begins",
    test: SHOWN_TEST,
  },
  {
    entries: [enteredAt(OPEN_REF), resumedEntry],
    name: "a nonlinear sitting resumed where its candidate left it",
    test: SHOWN_TEST,
  },
  {
    entries: [enteredAt(NOBODY)],
    name: "a sitting entered at no member of its test",
    test: SHOWN_TEST,
  },
  {
    entries: [enteredAt(SAVED)],
    name: "a linear sitting started at its second member",
    test: LINEAR_TEST,
  },
  {
    entries: [enteredAt(MEMBER), enteredAt(SAVED)],
    name: "a linear sitting resumed at a member after the one it is on",
    test: LINEAR_TEST,
  },
  {
    entries: [enteredAt(MEMBER), enteredAt(MEMBER)],
    name: "a linear sitting resumed at the member it is on",
    test: LINEAR_TEST,
  },
  {
    entries: [resumedEntry, resumedEntry],
    name: "a linear sitting started and resumed where its candidate left it",
    test: LINEAR_TEST,
  },
  {
    entries: [enteredAt(MEMBER), enteredAt(SAVED)],
    name: "a linear simultaneous sitting resumed at its next member",
    test: LINEAR_TOGETHER_TEST,
  },
  {
    entries: [enteredAt(MEMBER), enteredAt(SAVED), enteredAt(MEMBER)],
    name: "a linear simultaneous sitting moved on, then resumed at the member before",
    test: LINEAR_TOGETHER_TEST,
  },
] as const satisfies readonly EntryCase[];

const entrySpace: Gen<EntryCase> = element(entryCases);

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
 * What the entry table holds of a case: each entry's verdict, the member an accepted one presents,
 * up to the first that is not accepted, and the member the save after the last presents, where
 * every one was accepted.
 */
type EntryExpected = Readonly<{
  entries: readonly EntryVerdict[];
  saved: Option.Option<EntryMember>;
}>;

/**
 * The entry table, a fold over the case's entries of the members the sitting presented and the one
 * it presented last:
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
 * - A save of the member the last entry presented is accepted ("Shown before saved").
 *
 * @param c - The case.
 */
const entryExpectedOf = (c: EntryCase): EntryExpected => {
  const members: readonly EntryMember[] = entryMembers[c.test];
  const linear = c.test !== SHOWN_TEST;
  const entries: EntryVerdict[] = [];
  const presented = new Set<EntryMember>();
  let last = Option.none<EntryMember>();
  for (const entry of c.entries) {
    const wanted =
      entry.kind === "named"
        ? entry.item
        : Option.getOrElse(last, () => Option.getOrThrow(Arr.head(members)));
    const found = Arr.findFirst(members, (member) => member === wanted);
    if (Option.isNone(found)) {
      entries.push({ kind: "unchanged" });

      return { entries, saved: Option.none() };
    }

    const item = found.value;

    if (linear && members.slice(0, members.indexOf(item)).some((m) => !presented.has(m))) {
      entries.push({
        kind: "refused",
        law: { from: "LinearPreceding", kind: "contained", to: "PresentedMember" },
      });

      return { entries, saved: Option.none() };
    }

    if (linear && Option.isSome(last) && members.indexOf(item) < members.indexOf(last.value)) {
      entries.push({ kind: "refused", law: { kind: "check", name: "Linear_never_back" } });

      return { entries, saved: Option.none() };
    }

    if (c.test === LINEAR_TEST && Option.isSome(last) && item !== last.value) {
      entries.push({
        kind: "refused",
        law: { from: "MovedOn", kind: "contained", to: "AttemptedMember" },
      });

      return { entries, saved: Option.none() };
    }

    entries.push({ item, kind: "accepted" });
    presented.add(item);
    last = Option.some(item);
  }

  return { entries, saved: last };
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
 * The situations a case reaches, read from its entries and the table's verdicts.
 *
 * @param c - The case.
 * @param expected - The table's verdicts.
 */
const entrySituationsOf = (c: EntryCase, expected: EntryExpected): EntrySituation[] => {
  const linear = c.test !== SHOWN_TEST;
  const verdict = Option.getOrThrow(Arr.last(expected.entries));
  const entry = Option.getOrThrow(Arr.get(c.entries, expected.entries.length - 1));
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

  if (entry.kind === "resumed") {
    return [
      expected.entries.length === 1
        ? "a start where its candidate left it presents the first member"
        : "a resumption where its candidate left it presents the member last presented",
    ];
  }

  if (expected.entries.length === 1) {
    return linear ? [] : ["a nonlinear start presents the member it names"];
  }

  if (c.test === LINEAR_TOGETHER_TEST) {
    return [
      "a linear simultaneous resumption at its next member presents it, moving on submitting nothing",
    ];
  }

  return [
    linear
      ? "a linear resumption at the member it is on presents it"
      : "a nonlinear resumption presents the member it names, and a save of it is accepted",
  ];
};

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
 * its deadline, by the database's stamp.
 */
type SupersedeCase = Readonly<{ name: string; pastMicros: bigint }>;

/**
 * The budget a supersede case's candidate session begins with, two seconds: the first save lands a
 * second into it, and the later one at the case's offset past it, each at the instant the case
 * states on the moved clock.
 */
const supersedeBudgetMicros = 2_000_000n;

/**
 * Every supersede case: the later save 1.5 s past the deadline, within the in-flight grace, and 11
 * s past it, beyond the grace.
 */
const supersedeCases = [
  { name: "the later save 1.5 s past the deadline", pastMicros: 1_500_000n },
  { name: "the later save 11 s past the deadline", pastMicros: 11_000_000n },
] as const satisfies readonly SupersedeCase[];

const supersedeSpace: Gen<SupersedeCase> = element(supersedeCases);

/**
 * The two saves' texts: the in-time one, and the later one that would supersede it.
 */
const supersedeTexts = { first: "12", later: "125" } as const;

/**
 * The supersede table: the database is the clock. A save that arrives by its session's deadline and
 * the in-flight grace past it ({@link inFlightGraceMicros}) is admitted, the latest winning; one
 * that arrives after it is refused by "Response in time"; and the end submits the latest save
 * admitted (the close, `#ledger/finish.ts`). The browser's reading `given`, every save's its
 * session's beginning here, decides nothing.
 *
 * @param c - The case.
 */
const supersedeExpectedOf = (c: SupersedeCase) =>
  c.pastMicros <= inFlightGraceMicros
    ? ({ later: "accepted", submitted: supersedeTexts.later } as const)
    : ({ later: "refused", submitted: supersedeTexts.first } as const);

/**
 * The situations the supersede space must reach.
 */
const supersedeSituations = [
  "a later save within the grace supersedes the in-time one",
  "a later save past the grace is refused, and the in-time one is submitted",
] as const;

type SupersedeSituation = (typeof supersedeSituations)[number];

/**
 * One supersede case: a fresh child's sitting of the timed test, taken by the test runtime's own
 * take (`takeSitting`), entered with the case's budget, which presents {@link MEMBER}; its save of
 * the first text a second into the session; then, at the case's offset past the deadline, its save
 * of the later text, held to the table; then, a second later, the end with its finish, and the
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

    const { at, db } = yield* clockedDb;
    const programs = programsOfPackage(yield* suiteRead);
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: TIMED_TEST, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    const began = clockStart + oneSecond;
    const entered = yield* at(
      began,
      db.workload.startTimedTest.once({
        facts: {},
        params: { ...sitting, item: MEMBER, remaining: supersedeBudgetMicros },
      }),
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
          refusedBy(later.failure.refused, "Response in time"),
        `${c.name}: the later save refused by "Response in time", got ${Formatter.format(later)}`,
      );
    }

    const ended = yield* at(arrives + oneSecond, movedSubmit(db, programs, sitting));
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
 * A presence case: how a timed sitting's first candidate session ends, and the budget it begins
 * with, each instant on the moved clock and stated from the session's beginning.
 *
 * - `pause`: a second in, the candidate pauses, a beacon, then a suspension, in one transaction, then
 *   resumes.
 * - `lapse`: a beacon a second in, then two seconds of no sign (a closed tab), then the application
 *   suspends the session it finds abandoned, and the candidate resumes.
 * - `lapsePastDeadline`: the same with a one-second budget and the beacon half a second in, so the
 *   deadline passes while the tab is closed.
 * - `presentPastDeadline`: a beacon a microsecond past a one-second budget's deadline, then, two
 *   seconds later, a suspension.
 */
type PresenceCase = Readonly<{
  name: string;
  ending: "pause" | "lapse" | "lapsePastDeadline" | "presentPastDeadline";
}>;

/**
 * Every presence case.
 */
const presenceCases = [
  { ending: "pause", name: "a pause the candidate makes" },
  { ending: "lapse", name: "a closed tab, then the application's suspension" },
  { ending: "lapsePastDeadline", name: "a closed tab past the deadline, then the suspension" },
  { ending: "presentPastDeadline", name: "a beacon past the deadline, then a suspension" },
] as const satisfies readonly PresenceCase[];

const presenceSpace: Gen<PresenceCase> = element(presenceCases);

/**
 * The budgets a presence case begins with: ten minutes, or one second for the cases whose deadline
 * passes.
 */
const presenceBudgetOf = (c: PresenceCase): bigint =>
  c.ending === "lapsePastDeadline" || c.ending === "presentPastDeadline"
    ? oneSecond
    : 600n * oneSecond;

/**
 * Each presence case's last sign of presence, its pause or its beacon, from its session's
 * beginning: a second in, half a second into a one-second budget whose deadline then passes while
 * the tab is closed, or the microsecond past that deadline for a sign past it.
 */
const lastSigns = {
  lapse: oneSecond,
  lapsePastDeadline: oneSecond / 2n,
  pause: oneSecond,
  presentPastDeadline: oneSecond + 1n,
} as const satisfies Readonly<Record<PresenceCase["ending"], bigint>>;

/**
 * A closed tab's time, from a presence case's beacon to the suspension, two seconds: a pause
 * carries its own beacon and has none.
 */
const absence = 2n * oneSecond;

/**
 * The presence table: a candidate session is charged up to its last sign of presence (its start, a
 * beacon, a presentation, a response): the time after it, a closed tab's, is no time the candidate
 * used (H10). So a pause, which carries a beacon, is charged to the pause; a session suspended
 * after a closed tab is charged to its last beacon, and resumes with the rest, even where the
 * deadline passed while the tab was closed; and a session whose last sign is past its deadline is
 * refused its suspension by "Suspended in time" (Table 7.40), the test allowing no late
 * submission.
 *
 * @param c - The case.
 */
const presenceExpectedOf = (c: PresenceCase) =>
  c.ending === "presentPastDeadline"
    ? ({ kind: "refused", law: "Suspended in time" } as const)
    : ({ kind: "charged to the last sign" } as const);

/**
 * The situations the presence space must reach.
 */
const presenceSituations = [
  "a pause charged to the pause",
  "a closed tab's time not charged",
  "a closed tab across the deadline resumes with the rest",
  "a sign past the deadline refused its suspension",
  "an item's duration ends at the last sign of presence",
] as const;

type PresenceSituation = (typeof presenceSituations)[number];

/**
 * One presence case: a fresh child's sitting of the timed test, taken by the test runtime's own
 * take (`takeSitting`), entered with the case's budget; then its ending, held to the table; and,
 * where the suspension is accepted, a resumption a second after it, whose budget is held to the
 * first budget less the time the table charges, from the session's start to its last sign of
 * presence, and the member the start presented, whose built-in `duration` (the CQPM window's part)
 * is held to the same time: a closed tab's time counts against neither the budget nor a child's
 * rate. Every instant is the moved clock's: the take at {@link clockStart}, the entry a second
 * after it.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdPresence = (
  c: PresenceCase,
  child: string,
  note: (situation: PresenceSituation) => void,
) =>
  Effect.gen(function* hold() {
    const want = presenceExpectedOf(c);
    const { at, db, presence } = yield* clockedDb;
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: TIMED_TEST, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    const budget = presenceBudgetOf(c);
    const began = clockStart + oneSecond;
    const entered = yield* at(
      began,
      db.workload.startTimedTest.once({
        facts: {},
        params: { ...sitting, item: MEMBER, remaining: budget },
      }),
    );
    assert.deepStrictEqual<unknown>(
      { at: entryInstantsOf(entered.reads), kind: entered._tag },
      { at: [began], kind: "accepted" },
      `${c.name}: the timed entry, at the instant the case states`,
    );

    const sign = began + lastSigns[c.ending];
    const suspension = c.ending === "pause" ? sign : sign + absence;
    if (c.ending === "pause") {
      const paused = yield* at(
        sign,
        presence.workload.pauseTest.once({ facts: {}, params: sitting }),
      );
      assert.strictEqual(paused._tag, "accepted", `${c.name}: the pause`);
    } else {
      const beaconed = yield* at(
        sign,
        presence.workload.beaconTest.once({ facts: {}, params: sitting }),
      );
      assert.strictEqual(beaconed._tag, "accepted", `${c.name}: the beacon`);

      const suspended = yield* Effect.result(
        at(suspension, db.workload.suspendTest.once({ facts: {}, params: sitting })),
      );
      if (want.kind === "refused") {
        assert.isTrue(
          Result.isFailure(suspended) &&
            suspended.failure._tag === "refused" &&
            refusedBy(suspended.failure.refused, want.law),
          `${c.name}: the suspension refused by ${want.law}, got ${Formatter.format(suspended)}`,
        );
        note("a sign past the deadline refused its suspension");

        return;
      }

      assert.isTrue(
        Result.isSuccess(suspended) && suspended.success._tag === "accepted",
        `${c.name}: the suspension, got ${Formatter.format(suspended)}`,
      );
    }

    const resumed = yield* at(
      suspension + oneSecond,
      db.workload.resumeTest.once({
        facts: {},
        params: { ...sitting, item: MEMBER },
      }),
    );
    assert.strictEqual(resumed._tag, "accepted", `${c.name}: the resumption`);

    const budgets = Arr.fromIterable(
      yield* db.workload.budgetsOf.once({ facts: {}, params: { child } }),
    );
    assert.deepStrictEqual<unknown>(
      budgets.filter((row) => row.k === 1n).map((row) => String(row.remaining)),
      [String(budget - lastSigns[c.ending])],
      `${c.name}: the resumption's budget, the first less the time to the last sign of presence`,
    );

    const durations = Arr.fromIterable(
      yield* db.workload.durationsOf.once({ facts: {}, params: { child } }),
    ).filter((row) => row.package === PACKAGE && row.path === SHORT);
    assert.deepStrictEqual<unknown>(
      durations.map((row) => String(row.micros)),
      [String(lastSigns[c.ending])],
      `${c.name}: the member's duration, from its presentation at the start to the last sign of presence`,
    );
    note("an item's duration ends at the last sign of presence");
    if (c.ending === "pause") {
      note("a pause charged to the pause");
    } else if (c.ending === "lapse") {
      note("a closed tab's time not charged");
    } else {
      note("a closed tab across the deadline resumes with the rest");
    }
  });

/**
 * An item session's control and state, as the showing table states them for one session at one
 * checkpoint: the control it is delivered under, its attempts, whether it is closed, and the
 * attempts its max-attempts leaves it, none under 0 and for an adaptive item.
 */
type SessionWant = Readonly<{
  control: SessionControl;
  attempts: bigint;
  closed: boolean;
  left: Option.Option<bigint>;
}>;

/**
 * A showing case: a sitting of a test, taken, then its members answered (`answered`), or the
 * sitting ended with its first member presented (`ended`). Each lists what its item sessions are,
 * by item, at each checkpoint: after the take, then after each move.
 */
type ShowingCase = Readonly<{
  kind: "sitting";
  name: string;
  test: string;
  moves: "answered" | "ended";
  checkpoints: readonly (readonly (readonly [string, SessionWant])[])[];
  situations: readonly ShowingSituation[];
}>;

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
  "the end closes every member",
] as const;

type ShowingSituation = (typeof showingSituations)[number];

/**
 * A session's want: limited, its left what its max-attempts leaves after `attempts`.
 */
const limited = (control: SessionControl, attempts: bigint, closed: boolean): SessionWant => ({
  attempts,
  closed,
  control,
  left: Option.some(control.maxAttempts - attempts),
});

/**
 * A session's want with no left: under max-attempts 0, or of an adaptive item.
 */
const unlimited = (control: SessionControl, attempts: bigint, closed: boolean): SessionWant => ({
  attempts,
  closed,
  control,
  left: Option.none(),
});

/**
 * The controls the showing test's members are delivered under, each the nearest scope's
 * ({@link showingTestXml}), and a member's under no control.
 */
const showingControls = {
  draft: { maxAttempts: 0n, showFeedback: false, showSolution: true },
  member: { maxAttempts: 1n, showFeedback: false, showSolution: false },
  memberMin: { maxAttempts: 1n, showFeedback: false, showSolution: true },
  none: { maxAttempts: 1n, showFeedback: false, showSolution: false },
  saved: { maxAttempts: 1n, showFeedback: true, showSolution: true },
} as const satisfies Record<string, SessionControl>;

/**
 * The showing table: every case, with what each of its item sessions is at each checkpoint,
 * written from QTI 3.0.1's rule (information model §7.19 and Table 7.19.1), not the code.
 */
const showingCases = [
  {
    checkpoints: [
      [
        [SHORT, limited(showingControls.member, 0n, false)],
        [OTHER, limited(showingControls.saved, 0n, false)],
        [MEMBER_MIN, limited(showingControls.memberMin, 0n, false)],
        [DRAFT_MIN, unlimited(showingControls.draft, 0n, false)],
      ],
      [
        [SHORT, limited(showingControls.member, 1n, true)],
        [OTHER, limited(showingControls.saved, 0n, false)],
        [MEMBER_MIN, limited(showingControls.memberMin, 0n, false)],
        [DRAFT_MIN, unlimited(showingControls.draft, 0n, false)],
      ],
      [
        [SHORT, limited(showingControls.member, 1n, true)],
        [OTHER, limited(showingControls.saved, 0n, false)],
        [MEMBER_MIN, limited(showingControls.memberMin, 0n, false)],
        [DRAFT_MIN, unlimited(showingControls.draft, 1n, false)],
      ],
    ],
    kind: "sitting",
    moves: "answered",
    name: "a test's members under the nearest scope's settings, answered",
    situations: [
      "a setting from the item ref's own control",
      "a setting from the section that holds it",
      "the inner section's setting over the outer's",
      "a setting from the part",
      "max-attempts 0 open after an attempt",
      "feedback hidden once closed under show-feedback false",
      "marks after the last attempt with feedback hidden",
    ],
    test: SHOWING_TEST,
  },
  {
    checkpoints: [
      [
        [SHORT, limited(showingControls.member, 0n, false)],
        [OTHER, limited(showingControls.saved, 0n, false)],
        [MEMBER_MIN, limited(showingControls.memberMin, 0n, false)],
        [DRAFT_MIN, unlimited(showingControls.draft, 0n, false)],
      ],
      [
        [SHORT, limited(showingControls.member, 1n, true)],
        [OTHER, limited(showingControls.saved, 0n, true)],
        [MEMBER_MIN, limited(showingControls.memberMin, 0n, true)],
        [DRAFT_MIN, unlimited(showingControls.draft, 0n, true)],
      ],
    ],
    kind: "sitting",
    moves: "ended",
    name: "a test's members after its end",
    situations: [
      "the end closes every member",
      "feedback shown once closed under show-feedback true",
      "the solution once closed under show-solution true",
    ],
    test: SHOWING_TEST,
  },
  {
    checkpoints: [
      [
        [SHORT, limited(showingControls.none, 0n, false)],
        [OTHER, limited(showingControls.none, 0n, false)],
      ],
      [
        [SHORT, limited(showingControls.none, 1n, true)],
        [OTHER, limited(showingControls.none, 0n, false)],
      ],
    ],
    kind: "sitting",
    moves: "answered",
    name: "a test under no control, answered, as metis's converted tests are",
    situations: [
      "QTI's defaults where no scope writes one",
      "marks after the last attempt with feedback hidden",
      "feedback shown while attempts remain",
    ],
    test: UNTIMED_TEST,
  },
] as const satisfies readonly ShowingCase[];

const showingSpace: Gen<ShowingCase> = element(showingCases);

/**
 * What a review of a session shows by the rule (§1 of BL-FINISH's Showing note): feedback while it
 * is open, else where its show-feedback is true; marks where feedback shows or it closed; the
 * solution once closed, where its show-solution is true.
 *
 * @param want - The session's want.
 * @returns What its review shows.
 */
const showsOfWant = ({ closed, control }: SessionWant): ReviewShows => {
  const feedback = !closed || control.showFeedback;

  return { feedback, marks: feedback || closed, solution: closed && control.showSolution };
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
 * One showing case: a fresh child's item stage, begun with its decision's control and attempted,
 * or its sitting, taken by the test runtime's own take and moved as the case says; after the begin
 * or the take and after each attempt or move, every item session of the child is read as every
 * application reads it (`sessionsOf`, the ledger's `sessionControlOf`), and its control, its
 * attempts, whether it is closed, its attempts left and what its review shows
 * (`sessionFactsOf`, `reviewShowsOf`) are held to the table.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdShowing = (c: ShowingCase, child: string, note: (situation: ShowingSituation) => void) =>
  Effect.gen(function* hold() {
    for (const situation of c.situations) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const calls = yield* gradedCallsOf(yield* suiteRead);
    const stage = toSittingKey(1n);
    const sitting = { child, stage };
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
        const want = c.checkpoints[k] ?? [];
        assert.deepStrictEqual<unknown>(
          got.map(([path, facts]) => [
            path,
            {
              attempts: facts.session.attempts,
              closed: facts.session.closed,
              control: facts.control,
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

    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: MEMBER },
    });
    assert.strictEqual(entered._tag, "accepted", `${c.name}: the entry`);

    const began = Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at;
    const answerMember = (item: string) =>
      Effect.gen(function* answered() {
        const outcome = yield* calls.answer(
          { ...sitting, given: toBrowserReading(began), item, next: [] },
          { kind: "posted", values: stringResponse(controlTexts.long) },
        );
        assert.strictEqual(outcome._tag, "accepted", `${c.name}: the answer of ${item}`);
      });

    if (c.moves === "ended") {
      const ended = yield* calls.submit(sitting);
      assert.strictEqual(ended._tag, "accepted", `${c.name}: the end, graded`);
      yield* checkpoint(1);

      return;
    }

    yield* answerMember(MEMBER);
    yield* checkpoint(1);
    if (c.test === SHOWING_TEST) {
      const presented = yield* db.workload.presentItem.once({
        facts: {},
        params: { ...sitting, item: DRAFT_REF },
      });
      assert.strictEqual(presented._tag, "accepted", `${c.name}: the presentation of ${DRAFT_REF}`);
      yield* answerMember(DRAFT_REF);
      yield* checkpoint(2);
    }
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
 * A presence-window case: how its moves go on a fresh child's untimed sitting, entered, its first
 * member on screen from the entry, each move at an instant of the moved clock the case states.
 *
 * - `grows`: two beacons 1.5 s apart, within the grace.
 * - `graceJoins`: two beacons exactly the grace apart.
 * - `opensPastGrace`: two beacons the grace and a microsecond apart.
 * - `overlapRefused`: a window, then a window written as host rows inside it, and one just past it.
 * - `pause`: a beacon, a pause (a beacon, then a suspension, in one transaction) two seconds later, a
 *   resumption a second after it and a beacon a second after that, each gap within the grace.
 * - `tail`: a beacon, another a second later, then two seconds of no sign (a closed tab) and the
 *   application's suspension of the session it finds abandoned.
 */
type WindowCase = Readonly<{
  beacons: "grows" | "graceJoins" | "opensPastGrace" | "overlapRefused" | "pause" | "tail";
  name: string;
}>;

/**
 * Every presence-window case.
 */
const windowCases = [
  { beacons: "grows", name: "two beacons within the grace grow one window" },
  { beacons: "graceJoins", name: "two beacons exactly the grace apart share one window" },
  { beacons: "opensPastGrace", name: "a beacon past the grace opens a window of its own" },
  { beacons: "overlapRefused", name: "a window overlapping another is refused by the key" },
  { beacons: "pause", name: "a window across a pause credits nothing of the suspension" },
  { beacons: "tail", name: "a closed tab's time after the last beacon credits nothing" },
] as const satisfies readonly WindowCase[];

const windowSpace: Gen<WindowCase> = element(windowCases);

/**
 * A move of a presence-window case: a beacon, a pause, a resumption at {@link MEMBER} or the
 * application's suspension, at microseconds after the sitting's entry.
 */
type WindowMove = Readonly<{ after: bigint; move: "beacon" | "pause" | "resume" | "suspend" }>;

/**
 * What a presence-window case's moves are and what its reads must say after them: the windows, the
 * present time of each question visit with any, by its instant, and the last beacon they leave,
 * all in microseconds after the sitting's entry; or, after its beacons, a window overlapping
 * another, and one adjacent.
 */
type WindowExpected =
  | Readonly<{
      credits: readonly (readonly [visit: bigint, micros: bigint])[];
      kind: "moves";
      last: bigint;
      moves: readonly WindowMove[];
      reaches: WindowSituation;
      windows: readonly Window[];
    }>
  | Readonly<{ adjacent: Window; inside: Window; kind: "overlap"; moves: readonly WindowMove[] }>;

/**
 * A beacon a case sends, at microseconds after the sitting's entry.
 *
 * @param after - When it is sent.
 */
const beaconAfter = (after: bigint): WindowMove => ({ after, move: "beacon" });

/**
 * The presence-window table, each case's moves at microseconds after the sitting's entry and what
 * its reads must say, by the owner's presence design (2026-11-23): a beacon within 3 s of the
 * sitting's latest window grows it, any other opens one; a window is `[first, last + 1 µs)` and
 * credits from its first beacon to its last; no two windows of a sitting overlap; time credit is
 * cut at a suspension, and ends at the last beacon, never at what follows it.
 */
const windowExpected = {
  graceJoins: {
    credits: [[0n, 3_000_000n]],
    kind: "moves",
    last: 3_500_000n,
    moves: [beaconAfter(500_000n), beaconAfter(3_500_000n)],
    reaches: "a gap of exactly the grace joins",
    windows: [[500_000n, 3_500_001n]],
  },
  grows: {
    credits: [[0n, 1_500_000n]],
    kind: "moves",
    last: 2_000_000n,
    moves: [beaconAfter(500_000n), beaconAfter(2_000_000n)],
    reaches: "a window grown within the grace",
    windows: [[500_000n, 2_000_001n]],
  },
  opensPastGrace: {
    credits: [],
    kind: "moves",
    last: 3_500_001n,
    moves: [beaconAfter(500_000n), beaconAfter(3_500_001n)],
    reaches: "a gap past the grace opens a window",
    windows: [
      [500_000n, 500_001n],
      [3_500_001n, 3_500_002n],
    ],
  },
  overlapRefused: {
    adjacent: [2_000_001n, 2_000_002n],
    inside: [1_000_000n, 1_000_001n],
    kind: "overlap",
    moves: [beaconAfter(500_000n), beaconAfter(2_000_000n)],
  },
  pause: {
    credits: [
      [0n, 2_000_000n],
      [4_000_000n, 1_000_000n],
    ],
    kind: "moves",
    last: 5_000_000n,
    moves: [
      beaconAfter(1_000_000n),
      { after: 3_000_000n, move: "pause" },
      { after: 4_000_000n, move: "resume" },
      beaconAfter(5_000_000n),
    ],
    reaches: "a pause's suspended time credited to nothing",
    windows: [[1_000_000n, 5_000_001n]],
  },
  tail: {
    credits: [[0n, 1_000_000n]],
    kind: "moves",
    last: 2_000_000n,
    moves: [
      beaconAfter(1_000_000n),
      beaconAfter(2_000_000n),
      { after: 4_000_000n, move: "suspend" },
    ],
    reaches: "a closed tab's tail credited to nothing",
    windows: [[1_000_000n, 2_000_001n]],
  },
} as const satisfies Readonly<Record<WindowCase["beacons"], WindowExpected>>;

/**
 * The situations the presence-window space must reach.
 */
const windowSituations = [
  "a window grown within the grace",
  "a gap of exactly the grace joins",
  "a gap past the grace opens a window",
  "an overlapping window refused, an adjacent one admitted",
  "a pause's suspended time credited to nothing",
  "a closed tab's tail credited to nothing",
] as const;

type WindowSituation = (typeof windowSituations)[number];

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
  move: WindowMove["move"],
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
 * One presence-window case, held to {@link windowExpected}: its moves, each at the instant the
 * table states, then its reads, or its overlapping and adjacent windows.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdWindow = (c: WindowCase, child: string, note: (situation: WindowSituation) => void) =>
  Effect.gen(function* hold() {
    const want = windowExpected[c.beacons];
    const { at, began, db, presence, sitting } = yield* enteredSitting(c.name, child);
    for (const { after, move } of want.moves) {
      const moved = yield* at(began + after, windowMoveOf(db, presence, sitting, move));
      assert.strictEqual(moved, "accepted", `${c.name}: the ${move} at ${String(after)}`);
    }

    if (want.kind === "moves") {
      assert.deepStrictEqual<unknown>(
        yield* presenceReadsOf(db, child),
        {
          credits: new Map(want.credits.map(([visit, micros]) => [began + visit, micros])),
          last: began + want.last,
          windows: want.windows.map(([start, end]) => [began + start, began + end]),
        },
        `${c.name}: the windows, each visit's present time and the last beacon`,
      );
      note(want.reaches);

      return;
    }

    const windowAt = ([start, end]: Window) =>
      Effect.result(
        presence.workload.windowFacts.once({
          facts: {
            insert: {
              Presence: rowsOf("Presence", [
                { ...sitting, during: { end: began + end, start: began + start } },
              ]),
            },
          },
          params: {},
        }),
      );
    const inside = yield* windowAt(want.inside);
    assert.isTrue(
      Result.isFailure(inside) &&
        inside.failure._tag === "refused" &&
        refusedLawsOf(inside.failure.refused).some(
          (refusal) => refusal.law.kind === "primaryKey" && refusal.law.relation === "Presence",
        ),
      `${c.name}: the window inside another refused by Presence's key, got ${Formatter.format(inside)}`,
    );

    const adjacent = yield* windowAt(want.adjacent);
    assert.isTrue(
      Result.isSuccess(adjacent) && adjacent.success._tag === "accepted",
      `${c.name}: the window from the other's end admitted, half-open, got ${Formatter.format(adjacent)}`,
    );
    note("an overlapping window refused, an adjacent one admitted");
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
 * The windows a sitting's beacons at these readings leave, by the presence rule stated apart from
 * the put, for readings sent in any order: the readings sorted, each run of them whose gaps are
 * each within the grace one window, `[first, last + 1 µs)`.
 *
 * @param readings - The beacons' readings.
 */
const windowsOfReadings = (readings: readonly bigint[]): readonly Window[] => {
  const sorted = [...new Set(readings)].toSorted((a, b) => (a < b ? -1 : 1));
  const runs: [bigint, bigint][] = [];
  for (const reading of sorted) {
    const run = runs.at(-1);
    if (run !== undefined && reading - run[1] <= grace) {
      run[1] = reading;
    } else {
      runs.push([reading, reading]);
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
          Effect.result(
            db.workload.presentItem.once({ facts: {}, params: { ...sitting, item: at(i).ref } }),
          );
        if (probe) {
          const ahead = yield* presentAt(2);
          assert.isTrue(
            Result.isFailure(ahead) &&
              ahead.failure._tag === "refused" &&
              refusedBy(ahead.failure.refused, "Linear in order"),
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
              refusedBy(behind.failure.refused, "Linear never back"),
            `${seed}: the first member again, refused by "Linear never back", got ${Formatter.format(behind)}`,
          );
          note("a member behind the one presented is refused");
        }

        for (const i of Arr.range(2, order.length - 1)) {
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
          present: (ref: string) =>
            Effect.result(
              db.workload.presentItem.once({ facts: {}, params: { ...sitting, item: ref } }),
            ),
          presented: Arr.fromIterable(
            yield* db.workload.presentationsOf.once({ facts: {}, params: { child: learner } }),
          ).map(({ path }) => path),
        };
      });

    // The linear mixed test: the first member by place, refusals across the sections' runs, then
    // its order walked.
    const mixed = drawnOrderOf(run.first, mixedMembers);
    const mixedAt = (i: number) => Option.getOrThrow(Arr.get(mixed, i));
    const linear = yield* started(SHUFFLED_MIXED_TEST, run.first, `${child}c`);
    assert.deepStrictEqual<unknown>(linear.presented, [SHORT], `${run.first}: the mixed start`);
    note("a mixed start presents the first member by place");

    const ahead = yield* linear.present(mixedAt(2).ref);
    assert.isTrue(
      Result.isFailure(ahead) &&
        ahead.failure._tag === "refused" &&
        refusedBy(ahead.failure.refused, "Linear in order"),
      `${run.first}: the first section's second-ranked first, refused by "Linear in order", got ${Formatter.format(ahead)}`,
    );
    note("a shuffled member ahead of its section's first is refused");

    const past = yield* linear.present(OPEN_REF);
    assert.isTrue(
      Result.isFailure(past) &&
        past.failure._tag === "refused" &&
        refusedBy(past.failure.refused, "Linear in order"),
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
        refusedBy(back.failure.refused, "Linear never back"),
      `${run.first}: the first member again, refused by "Linear never back", got ${Formatter.format(back)}`,
    );
    note("a member before a shuffling section is never returned to");
    for (const i of Arr.range(2, mixed.length - 1)) {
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
        refusedBy(farBack.failure.refused, "Linear never back"),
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

    // The nonlinear mixed test: placed in its order, and free to move either way.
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

    // The loose test: whitespace and a comment in its ordering, its refs fixed false, delivered.
    const loose = drawnOrderOf(run.first, looseMembers);
    const looseSitting = yield* started(SHUFFLED_LOOSE_TEST, run.first, `${child}e`);
    assert.deepStrictEqual<unknown>(
      [looseSitting.presented, looseSitting.places],
      [loose.slice(0, 1).map(({ path }) => path), loose.map(({ path }) => path)],
      `${run.first}: the loose sitting starts at its least-ranked member and places its order`,
    );
    note("an ordering of whitespace and a comment, over refs fixed false, is delivered");

    // The individual test, FastMath's shape: its start and its places.
    const individual = shuffledOrderOf(run.second);
    const alone = yield* started(SHUFFLED_INDIVIDUAL_TEST, run.second, `${child}f`);
    assert.deepStrictEqual<unknown>(
      [alone.presented, alone.places],
      [individual.slice(0, 1).map(({ path }) => path), individual.map(({ path }) => path)],
      `${run.second}: the individual sitting starts at its least-ranked member and places its order`,
    );
    note("an individual part's sitting starts at its least-ranked member");
  });

/**
 * A run of up to twelve beacons, sent in order or in a drawn order.
 */
const beaconRuns: Gen<BeaconRun> = (source) => {
  const gaps = array(gapOf, { max: 11, min: 0 })(source);
  const places = Arr.makeBy(gaps.length + 1, (place) => place);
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
  "a beacon out of order",
  "a beacon joins two windows",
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

    for (const place of run.order) {
      const reading = Arr.getUnsafe(readings, place);
      const sent = readings.filter(
        (_, index) => run.order.indexOf(index) <= run.order.indexOf(place),
      );
      const before = windowsOfReadings(sent.filter((other) => other !== reading)).length;
      const beaconed = yield* at(
        reading,
        presence.workload.beaconTest.once({ facts: {}, params: sitting }),
      );
      assert.include(["accepted", "unchanged"], beaconed._tag, `the beacon at ${String(reading)}`);
      if (windowsOfReadings(sent).length < before) {
        note("a beacon joins two windows");
      }
    }

    const sorted = readings.toSorted((a, b) => (a < b ? -1 : 1));
    const expected = windowsOfReadings(readings);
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
    assert.deepStrictEqual<unknown>(
      days,
      [...credit.entries()].toSorted(([a], [b]) => (a < b ? -1 : 1)),
      "the present time by UTC day, against the serial reference",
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

    if (run.order.some((place, index) => place !== index)) {
      note("a beacon out of order");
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

const guardedTakeCases = [
  { again: false, name: "a first take" },
  { again: true, name: "a take, then another of the same test" },
] as const satisfies readonly GuardedTakeCase[];

const guardedTakeSpace: Gen<GuardedTakeCase> = element(guardedTakeCases);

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

    if (c.again) {
      const again = yield* take(toSittingKey(2n));
      assert.strictEqual(again._tag, "unchanged", `${c.name}: the second take, guarded`);
      assert.deepStrictEqual<unknown>(yield* sessions, taken, `${c.name}: no item session added`);
      note("a take again: the child's unended sitting guards it, and it writes nothing");
    }
  });

describe.skipIf(Option.isNone(lease))(
  "an AI-graded essay's result relations, a templated item's take and an adaptive item's attempts, on the runner's database",
  () => {
    layer(movedSuiteLayer.pipe(Layer.provideMerge(suiteLayerOf("results"))), {
      excludeTestServices: true,
      timeout: "300 seconds",
    })(
      "waiting, grading in the write after which nothing waits, operands, status, values and credit under a composition with rubric-score's grader",
      (it) => {
        it.effect(
          "grades an AI-graded essay pending on its draws, completes it with their replies, and leaves a declined draw pending",
          (ctx) =>
            Effect.gen(function* holdEveryEssay() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* searched(
                ctx,
                exhaust(
                  {
                    box: "every essay case, answered or ended, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<EssaySituation>(essaySituations),
                    generator: essaySpace,
                    literal: (c: EssayCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "essayExpectedOf, the rule table: the item's rules, rubric-score's contract, the owner's credit, a decline never an input",
                    },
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
              yield* Effect.log(`the essay held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
          searchTimeout,
        );

        it.effect(
          "holds a test's responses to its candidate sessions and its time, and reads back each move's standing",
          (ctx) =>
            Effect.gen(function* holdEveryResponse() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* onMovedClock(
                searched(
                  ctx,
                  exhaust(
                    {
                      box: "each timing of a save in the open session, and an untimed sitting's save before, between and after its candidate sessions, each on a fresh child",
                      caseHang,
                      coverage: requiredInSpace<ResponseSituation>(responseSituations),
                      generator: responseSpace,
                      literal: (c: ResponseCase) => c.name,
                      oracle: {
                        kind: "specification",
                        name: "responseExpectedOf: inside a candidate session (QTI 3.0.1 §2.2.1), of a member shown (§2.3), arriving, by the database's stamp, within its time and the in-flight grace unless the test allows late submission (Table 7.40.3)",
                      },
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
              yield* Effect.log(`the responses held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
          searchTimeout,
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
                      box: "an in-time save, then a later one within and past the in-flight grace, each on a fresh child",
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
          searchTimeout,
        );

        it.effect(
          "charges a candidate session up to its last sign of presence, never a closed tab's time",
          (ctx) =>
            Effect.gen(function* holdEveryPresenceCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* onMovedClock(
                searched(
                  ctx,
                  exhaust(
                    {
                      box: "a pause, a closed tab before and across the deadline, and a sign past it, each on a fresh child",
                      caseHang,
                      coverage: requiredInSpace<PresenceSituation>(presenceSituations),
                      generator: presenceSpace,
                      literal: (c: PresenceCase) => c.name,
                      oracle: {
                        kind: "specification",
                        name: "presenceExpectedOf: a candidate session is charged up to its last sign of presence (H10), and one whose last sign is past its deadline is refused its suspension (Table 7.40)",
                      },
                      suite: "ledger/results/presence",
                    },
                    (row, c) =>
                      Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                        Effect.flatMap((k) =>
                          holdPresence(row, `user_ledgerpres${String(k)}`, (situation) => {
                            c.note(situation);
                          }),
                        ),
                        Effect.orDie,
                      ),
                  ),
                ),
              );
              yield* Effect.log(`the presences held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
          searchTimeout,
        );

        it.effect(
          "keeps one presence window a stretch of beacons, refuses an overlap, and credits each visit from the first beacon to the last",
          (ctx) =>
            Effect.gen(function* holdEveryWindowCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* onMovedClock(
                searched(
                  ctx,
                  exhaust(
                    {
                      box: "beacons within, at and past the grace, an overlapping window, a pause and a closed tab, each on a fresh child",
                      caseHang,
                      coverage: requiredInSpace<WindowSituation>(windowSituations),
                      generator: windowSpace,
                      literal: (c: WindowCase) => c.name,
                      oracle: {
                        kind: "specification",
                        name: "windowExpected: the owner's presence design (2026-11-23), a window grown within 3 s, `[first, last + 1 µs)`, no two overlapping, credit cut at a suspension and ending at the last beacon",
                      },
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
              yield* Effect.log(`the windows held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
          searchTimeout,
        );

        it.effect(
          "puts the windows the serial reference gives for any run of beacons, in any order, and credits them by UTC day",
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
                      kept: [],
                      literal: (run) => JSON.stringify(run),
                      oracle: {
                        kind: "second-implementation",
                        name: "windowsOfReadings and creditByDayOf: the readings sorted, each run whose gaps are within the grace one window, credited first beacon to last and split at UTC midnights",
                      },
                      runs: 64,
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
          searchTimeout,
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
              const exhausted = yield* searched(
                ctx,
                exhaust(
                  {
                    box: "each sequence of presentations, saves and answers of the controls test's members, then its end, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<ControlsSituation>(controlsSituations),
                    generator: controlsSpace,
                    literal: (c: ControlsCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "controlsExpectedOf: validate-responses holds the candidate's answer alone (Table 7.19.7, §2.2.4), max-attempts 0 takes an attempt after each (Table 7.19.1), the end submits every presented member in progress unvalidated and none never presented (Tables 7.19.6, 5.115)",
                    },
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
              yield* Effect.log(`the controls held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
          searchTimeout,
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
                    box: "each item stage's control and attempts, and each test's members under its scopes, answered and ended, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<ShowingSituation>(showingSituations),
                    generator: showingSpace,
                    literal: (c: ShowingCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "the showing table: each setting the nearest scope's, else QTI's default (§7.19); open while attempts remain, closed at the last, at completion or at the end (Table 7.19.1); feedback while open, else show-feedback; marks once feedback shows or closed; the solution once closed under show-solution (Tables 7.19.2, 7.19.3)",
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
          searchTimeout,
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
                    box: "each sequence of presentations and saves of the shown test's human-scored essay, then its end, each on a fresh child",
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
          searchTimeout,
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
                    box: "each sequence of entries of the shown test and the linear tests, a suspension between each two, then a save of the member entered at, each on a fresh child",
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
          searchTimeout,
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
                    kept: [],
                    literal: (run) => JSON.stringify(run),
                    oracle: {
                      kind: "specification",
                      name: "shuffledOrderOf: a shuffling section presents its members in ascending HMAC-SHA-256 under the sitting's decision seed over ordering, package and item ref (§5.98.1, plate's keyed digest), in turn and never back (Table 5.159.4, §2.8.2)",
                    },
                    runs: 24,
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
          searchTimeout,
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
                    box: "a guarded take of the untimed test, once and twice, each on a fresh child",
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
          searchTimeout,
        );

        it.effect(
          "refuses a save whose session took an attempt since its admission read it, and admits it again on the answer; the save that skips the stale check is killed",
          () =>
            Effect.gen(function* holdStaleSave() {
              yield* Effect.scoped(published);

              const { suite } = yield* SuiteLogin;
              const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
              const read = yield* suiteRead;
              const calls = yield* gradedCallsOf(read);
              const programs = programsOfPackage(read);
              const given = toBrowserReading(1n);

              /**
               * A sitting of the controls test on a fresh child, entered and at the draft member.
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
                    params: { ...sitting, item: DRAFT_REF },
                  });
                  assert.strictEqual(started._tag, "accepted", `${child}: started at the draft`);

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
                      params: { ...sitting, item: DRAFT_REF },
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
                              ? Effect.asVoid(
                                  calls.answer(
                                    { ...sitting, given, item: DRAFT_REF, next: [] },
                                    { kind: "posted", values: stringResponse("an answer") },
                                  ),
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
                                  params: { ...sitting, item: DRAFT_REF },
                                }),
                              )
                            : Effect.succeed({
                                savedFirst: params.savedFirst,
                                savedOn: params.savedOn,
                              }),
                          (anchor) =>
                            db.workload.saveTestItem.once({
                              facts: {},
                              params: { ...sitting, given, item: DRAFT_REF, ...params, ...anchor },
                            }),
                        ),
                    },
                    stringResponse("a draft"),
                    programs,
                  );

                  return { reads: yield* Ref.get(reads), saved } as const;
                });

              const held = yield* interleaved("user_ledgerstalesave", false);
              assert.deepStrictEqual(
                { reads: held.reads, saved: held.saved._tag },
                { reads: 2, saved: "saved" },
                "the save is refused as stale once, read again and admitted on the answer",
              );

              const mutant = yield* interleaved("user_ledgerstalesavemutant", true);
              assert.notDeepEqual(
                { reads: mutant.reads, saved: mutant.saved._tag },
                { reads: 2, saved: "saved" },
                "the save that skips the stale check stores what its stale read admitted, and is killed",
              );
            }).pipe(Effect.orDie),
          searchTimeout,
        );

        it.effect(
          "ends a sitting whose shown member was never answered in one write, the one end whoever ends it, and the sitting is final, awaiting no evaluation",
          () =>
            Effect.gen(function* holdEndUnanswered() {
              yield* Effect.scoped(published);

              const { suite } = yield* SuiteLogin;
              const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
              const calls = yield* gradedCallsOf(yield* suiteRead);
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

              const ended = yield* calls.submit(sitting);
              assert.deepStrictEqual(
                { kind: ended._tag, standing: standingsOf(ended.reads) },
                { kind: "accepted", standing: ["final"] },
                "the end and its grade, one write, final",
              );

              const awaiting = Arr.fromIterable(
                yield* db.workload.awaitingEvaluationsOf.once({ facts: {}, params: { child } }),
              );
              assert.deepStrictEqual(awaiting, [], "nothing awaits evaluation");
            }).pipe(Effect.orDie),
          searchTimeout,
        );
      },
    );
  },
);
