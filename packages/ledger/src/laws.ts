/**
 * The ledger's law catalog: every law its levels state, by the name a refusal shows, with where its
 * statement comes from, the one statement of both. Each statement of the ledger's levels takes its
 * entry here once (grizzle's `law({ name, source }, statement)`, by {@link named}), so a refusal of
 * a ledger law, in this package or a level above, names it as its author does. pantry's laws take
 * theirs from its own table (`@qti-pie/pantry/vocab/laws.ts` `lawTable`), in the same form: a QTI
 * rule's source is the information model's page and anchor, then the section, the class and its
 * words; a rule of the ledger's own representation is the module and the relation that state it.
 * A relation's primary key, a generated field, a text type's pattern and a contract take theirs
 * at their declarations the same way.
 */
import * as g from "@bjornpagen/grizzle";

/**
 * QTI 3.0.1's information model, the page every QTI source names an anchor of.
 */
const info = "https://www.imsglobal.org/spec/qti/v3p0/info";

/**
 * CAT 1.0's Service Information Model (IM), the page every CAT IM source names a section of.
 */
const catIm = "https://www.imsglobal.org/sites/default/files/spec/cat/information_model/index.html";

/**
 * CAT 1.0's Implementation Guide (IG), the page every CAT IG source names a section of.
 */
const catIg = "https://www.imsglobal.org/spec/cat/v1p0/impl/";

/**
 * A law's source: where its statement comes from.
 */
interface LedgerLaw {
  readonly source: string;
}

/**
 * Every law the ledger's levels state, by name, with its source.
 */
export const ledgerLaws = {
  "Abort only what qti-pie ended": {
    source: `${catIg} §3.5, §4.2 (endSession aborts a session the engine has not ended): an abort is of a session qti-pie ended, by platform, abandoned or withdrawn, one a session (spec reading cat-end-operations; src/cat-sessions.ts CatSessionAbort)`,
  },
  "Adaptive members are presented": {
    source: `${catIm} §7.1.1.3; ${catIg} §4.3.1: an adaptive section's selected items are the items it presents, so a pool item's MemberPlace is of a presented member, written by the write that first presents it, and a pool item never presented has no place, no item session, no snapshot and no attempt (spec reading cat-selected-presented; src/test-laws.ts PoolPlace; src/item-sessions.ts ItemSession)`,
  },
  "Admission of a save": {
    source:
      "src/ledger.ts SavedOn, SavedFirst: a save's admission names the save and the attempt its admission read, itself an attempt of the session",
  },
  "Arm of its version": {
    source:
      "src/rubrics.ts: each arm's parts are of a version of that arm, and a version of an arm with one row its arm's has that row, so a version is of exactly one arm (C6's answers, Q2)",
  },
  "Attempt of an item's mode": {
    source:
      "src/ledger.ts: every processed attempt is of an item whose mode its package states, pantry's ItemMode, one row a published item document, adaptive or not; so Delivery's CompletedSession reads ItemMode at a key its own row names, and grizzle stores it in the learner's unit (its schema docs, 'Derived tables': a sealed unit's content read by reference)",
  },
  "Banked time": {
    source: `${info}#DerivedCharacteristic_TimeLimits (§7.40: 'the time limits relate to the durations of all the item sessions plus any other time spent navigating that part of the test'): a part clock's banked time is the credit of its earlier stretches, each its last beacon less its first, so the clock's counted time is its definition's, one probe a write: each stretch past the first banks the one before it, the time banked before it beside that stretch's generated reach, a containment of their fields (src/sittings.ts PartClock, PartStretch; src/delivery.ts ClockStep; spec reading part-time-on-screen)`,
  },
  "Browser reading": {
    source:
      "src/sittings.ts BrowserReading: 'The browser's reading of the database's clock when the candidate gave a response, in microseconds since the Unix epoch', a type of its own that no law relates to an instant",
  },
  "Budget never below its limit": {
    source: `${info}#DerivedCharacteristic_TimeLimits.Attr_max-time (Table 7.40.2, 'This is the maximum duration, in seconds, allocated to the test'; §2.8.5, 'the durations may be changed depending on the relevant accessibility values in the Personal Needs & Preferences settings for the learner'; AfA PNP 3.0 Table 4.1.20, additional-testing-time: 'the user will be allowed additional time'): a timed part's applied limit is never below its max-time (src/delivery.ts BudgetFloor)`,
  },
  "Budget of a timed part": {
    source: `${info}#DerivedCharacteristic_TimeLimits (Table 7.40, 'Parents: ... AssessmentTest, TestPart'): a part's applied limit, or its unlimited grant, is of a part of its sitting's test that states a max-time, its own or, in a test of one part, its test's (src/delivery.ts TimedSittingPart; src/sittings.ts PartBudget, PartUnlimited)`,
  },
  "Candidate data of its request": {
    source: `${catIm} §5.3.1 (createSession's personalNeedsAndPreferences and priorData; no demographics are sent, Bjorn's decision D1): the candidate data a session was created with is its request's, so every PNP digest and prior data pair is of a CatSessionRequest (spec reading cat-pnp-demographics-prior; src/cat-sessions.ts)`,
  },
  "Candidate session place": {
    source: `${info}#Main2p2 (§2.2.1: 'During each attempt the candidate interacts with the item through one or more candidate sessions'): a sitting's candidate sessions by their place k, a visit and its suspension one a place (src/sittings.ts TestVisit, TestSuspension)`,
  },
  "Cap between criteria": {
    source: "src/rubrics.ts RubricCap: a cap's capped and by criteria are criteria of its version",
  },
  "Clock on screen": {
    source:
      "src/sittings.ts PartClock, PartStretch: each clock is of a part its sitting entered (ClockReach, whose every row is of a started part, src/delivery.ts PartStart), each stretch is its window's cut to the part, the stretches' windows run from the part's anchor to the latest, and no window credits the part outside them, so the clock is OnScreenTime up to its limit and its run-out OnScreenRunOut (src/delivery.ts ClockReach, StretchReach, FirstWindow, ClockLatest, ClockNext, UnclockedOpen, UnclockedEnded)",
  },
  "Closed answer never rewritten": {
    source: `${info}#DataCharacteristic_ItemBody (§5.79: in the closed or review state 'the interactions must be disabled so as to prevent the candidate from setting or updating the values of the associated response variables'; Table 7.19.1, max-attempts 1 by default): no response snapshot of a member that takes one attempt follows that attempt, keyed on its item session and its item ref's control (src/test-laws.ts ClosedSnapshot)`,
  },
  "Closed with its part": {
    source: `${info}#DataCharacteristic_ResponseProcessing (§4.6: 'The end of an attempt, and therefore response processing, must only take place in direct response to a user action or in response to some expected event, such as the end of a test'): an individual nonlinear part's end ends the attempt of every member of it the candidate was shown, begun at its presentation (src/sitting-queries.ts closingOf, the close rule, closed and graded in the end's write, src/grading/writes.ts closeOf; src/test-laws.ts ClosedPresentation)`,
  },
  "Compiled at publication": {
    source:
      "src/ledger.ts CompileVerdict: 'the compile's verdict on each published item and test', written by the transaction that founds its package (src/publication.ts), so a document @qti-pie/processing compiles (CompiledDocument: an item's or a test's) holds exactly one verdict, and a verdict is of such a document",
  },
  "Credit of a processed attempt": {
    source: "src/ledger.ts AttemptCredit: a credit is of a processed attempt",
  },
  "Criterion in its version": {
    source: "src/rubrics.ts RubricCriterion: each criterion is of a published rubric version",
  },
  "Decision seed": {
    source:
      "src/keys.ts DecisionSeed: 'the version 4 UUID an application's decision draws for a sitting, which every draw the sitting makes keys from'",
  },
  "Declared type": {
    source: `${info}#RootCharacteristic_OutcomeDeclaration.Attr_cardinality (Table 4.5.2, and the response's, template's and context's: a variable's cardinality and base-type are its declaration's, ${info}#RootCharacteristic_OutcomeDeclaration.Attr_base-type): 'A value's cardinality is its declaration's, so the relation a value is in names it; its base type is its cell's tag, which PostgreSQL generates beside it as baseType, and one law per relation holds that pair to the declaration through a foreign key carrying the tag' (src/ledger.ts)`,
  },
  "Decline grader": {
    source: "src/ledger.ts OperatorDecline: its grader version is of its operator's class",
  },
  "Decline of a demand": {
    source: "src/ledger.ts OperatorDecline: a decline is of a demanded application",
  },
  "Default submission": {
    source:
      "src/ledger.ts DefaultSubmission: 'An attempt that submitted every response at its default, posting none (a skip, or a presented member its test's end submits unsaved)', a snapshot of kind attempt",
  },
  "Delivered shape": {
    source:
      "src/delivery.ts DeliveredTest: every sitting's test (TestSession's package and path) is a test this runtime delivers, a key of the stored DeliveredTest",
  },
  "Demand of an application": {
    source:
      "src/ledger.ts ApplicationDemand: a recorded custom operator the attempt's response processing reached, an application of its item (the registry's RecordedApplication)",
  },
  "Demand of its attempt": {
    source:
      "src/ledger.ts ApplicationDemand: 'a fact of the grader's run, which only the grade write stores', by the attempt's key",
  },
  "Distinct values": {
    source: `${info}#Enumerated_CardinalityEnum (§8.17, CardinalityEnum: 'multiple' - 'containers may contain multiple occurrences of the same value'): 'a multiple's distinct values, each with how many times it occurs', each distinct value one row, keyed by its cell's image (src/ledger.ts)`,
  },
  "End at a window": {
    source:
      "src/sittings.ts PartEnd: an end records the sitting's latest presence window when it was written, by its ordinal, so the next part's anchor is a window of its sitting (src/delivery.ts partAnchors), and the presence's reach it records lies in that window, past its first sign and at most its end (src/delivery.ts EndReach)",
  },
  "End by engine at an answer": {
    source: `${catIg} §4.2 (a session ends when submitResults returns no stage): a session ended by its engine is ended at the answer to its last submission, which staged nothing (spec reading cat-session-end; src/cat-sessions.ts CatSessionEnd; src/cat-session-laws.ts EngineEndStage)`,
  },
  "End of a visit": {
    source:
      "src/sittings.ts PartEnd: the end of a sitting's test part, 'the candidate's move on out of it, its submission, or the delivery engine's close', ends a candidate session of it",
  },
  "Ended on a read": {
    source:
      "G5 §3 (src/ledger.ts EndRead): every part's end names the read its grade was computed from, written with it in one graded write (src/grading/writes.ts closeOf), so no part's end is stored ungraded and a completion grades on the pending grade's read (D4); the sitting's end is its last part's (src/part-ends.ts SittingEnd)",
  },
  "Ended part never presented": {
    source: `${info}#DataCharacteristic_ItemBody (§5.79: in the closed or review state 'the interactions must be disabled so as to prevent the candidate from setting or updating the values of the associated response variables'): every presentation of a member of a part, the item session entering the interacting state, comes before its part's end (src/part-ends.ts PartPresentation)`,
  },
  "Ended part never saved": {
    source: `${info}#DataCharacteristic_ItemBody (§5.79: in the closed state 'the interactions must be disabled so as to prevent the candidate from setting or updating the values of the associated response variables'): every response snapshot of a member of a part is at or before its part's end, the close's own attempt stamped with it (src/part-ends.ts PartSnapshot)`,
  },
  "Ended past its minimum": {
    source: `${info}#DerivedCharacteristic_TimeLimits.Attr_min-time (Table 7.40.1: 'This is the minimum duration, in seconds, allocated to the test'; Bjorn's D4 = A, 2026-12-01): the candidate ends a part with a min-time only once its counted time reaches it, a minimum at most its max-time, so an end by time meets it; an expected event's end is not bound (src/delivery.ts MinimumEnd, PartMinimum)`,
  },
  "Ends in turn": {
    source: `${info}#DataCharacteristic_Ordering (§5.98: 'The sequence starts with the first item of the first section of the first test part and continues through to the last item of the last section of the last test part. This sequence is constant throughout the test.'): a part's end has the end of the part before it, a forced end writing every remaining part's at one instant (src/part-ends.ts EndedPrior)`,
  },
  "Engine of its ref": {
    source: `${catIg} §2.2 (qti-adaptive-engine-ref's href: 'The URL prefix of the CAT engine service endpoints'): a registration calls the engine its section's engine ref names, the roster's CatEngineRef of the href as the test writes it, so a section whose href no ref holds is never registered (spec reading cat-engine-ref; src/cat/registrations.ts CatSectionRequest; src/registry/levels.ts CatSectionEngine)`,
  },
  "Evaluation application": {
    source:
      "src/ledger.ts OperatorEvaluation: 'the value a recorded custom operator took in an attempt (the registry's `RecordedApplication`, `#registry/levels.ts`)', of the operator's class",
  },
  "Evaluation grader": {
    source:
      "src/ledger.ts OperatorEvaluation: 'the grader version that produced it (the registry's `Grader`, of that class)'",
  },
  "Evaluation instant": {
    source:
      "src/ledger.ts OperatorEvaluation: by the attempt's key, the operator's place in the item's document (`start`) and the instant it was recorded, 'a clock whose child is the application, so one row per application and attempt'",
  },
  "Evaluation key": {
    source:
      "src/ledger.ts OperatorEvaluation: 'a fact the registered evaluator records once per application and attempt, which every grade of the attempt reads, so every invocation of response processing reads the same value' (ASI §2.11.3: 'Operators never effect the values of itemVariables directly')",
  },
  "Evaluation of a demand": {
    source: `${info}#Main2p11 (§2.11.3: 'Operators never effect the values of itemVariables directly'): an operator's recorded value answers the demand of the attempt whose response processing reached it (src/ledger.ts OperatorEvaluation, ApplicationDemand)`,
  },
  "Every criterion judged": {
    source:
      "src/operands.ts LevelDue: a levels reply judges every criterion of its application's rubric version",
  },
  "Every moment the registration's": {
    source:
      "src/cat/registrations.ts CatSectionMoment: a registration's request, reads, incidents and end are each at a moment of its own registration on one clock, its section's own, the moment of one write, numbered within its registration from w = 1 ((n, w) a key), its request at its first; each instant stamped by the write that adds it above every instant its section holds, one to a write (docs/cat/resources.md, Instants), so they are ordered as they were committed",
  },
  "Every moment the sitting's": {
    source:
      "src/sittings.ts TestMoment: every instant a candidate session's request, submission, call, end or incident carries is a moment of its sitting's clock, so a session's facts are ordered as they were committed beside the sitting's own (src/cat-sessions.ts)",
  },
  "Every recorded item stated": {
    source:
      "src/ledger.ts RecordedItemRef: every item ref whose item, in its own package (pantry's ItemRefTarget, spec reading package-item-ref), holds an application of a recorded class (the registry's RecordedApplication) is stated at the item ref's own package (RefRecordedItem into RecordedItemRef), so the delivery's A8 reads a test's own package alone",
  },
  "Feeds its scope": {
    source: `${catIg} §4.3.2 (the platform 'must process the result reported by the CAT engine by merging' it with the declared and built-in variables and other engines'): each kept outcome feeds the variables of its scope the merge gives it, each once, or is ignored for one cause, never both, its answer's write storing the merge's answer beside it (spec reading cat-outcome-merge; src/cat-merge.ts mergedOf; src/cat-sessions.ts CatOutcomeFeeds, CatOutcomeIgnored; src/cat-session-laws.ts FedAndIgnored, UnmergedOutcome)`,
  },
  "File value bound": {
    source:
      "src/scalars.ts FileName, FileType: a file value's name at most NAME_MAX bytes, as a file system bounds one (pantry's src/qti/limits.ts nameMaxBytes), and its MIME type at most RFC 6838's type and subtype of 127 characters each about a slash (pantry's src/qti/media.ts mediaTypeBytes)",
  },
  "Final after the end": {
    source:
      "src/sittings.ts SittingFinal: 'A sitting whose outcomes are final', stored once its sitting has ended (src/part-ends.ts SittingEnd, its last part's PartEnd)",
  },
  "Final after the engines": {
    source: `${catIg} §4.3.2 (test outcome processing 'may refer to the outcome variables reported by the CAT engine'): a sitting is final only once every candidate session it requested has ended (spec reading cat-processing-order; src/cat-session-laws.ts UnendedFinal)`,
  },
  "Final at its run": {
    source: `${info}#DataCharacteristic_OutcomeProcessing (§5.102: 'It happens after any (item level) response processing triggered by the submission'): a final sitting's run in force is the one the write that made it final ran, after every attempt's response processing it completed, so its outcomes are the final ones, and no run follows it (src/results.ts FinalRun)`,
  },
  "Final has its run": {
    source:
      "src/ledger.ts SittingFinal ⊆ TestOutcomeRun: a final sitting has a test outcome processing run, its outcomes' header, which src/results.ts FinalRun holds at its final instant",
  },
  "Final instant": {
    source:
      "src/sittings.ts SittingFinal: 'stored at the instant the write that made it so stamps (a clock whose child is the sitting)'",
  },
  "Final key": {
    source: "src/sittings.ts SittingFinal: 'one row per sitting'",
  },
  "Final settled": {
    source:
      "src/results.ts SittingFinal ⊆ SettledSitting: a final sitting has ended and holds no attempt not final",
  },
  "First stage at creation": {
    source: `${catIg} §3.3 (nextItems 'Required'), §4.2 ('one Create Session request returning at minimum a one-item stage'): a session has stage 0 exactly where it has its CatSession, a containment both ways (spec reading cat-session-end; src/cat-sessions.ts CatStage)`,
  },
  "Given snapshot": {
    source:
      "src/ledger.ts SnapshotGiven: 'A sitting's response snapshot with `given`', beside its snapshot",
  },
  "Graded after its prior": {
    source:
      "src/ledger.ts GradedOn, GradedFirst: a processed attempt's prior, itself a processed attempt of the same item session",
  },
  "Graded its latest save": {
    source:
      "G5 §3 L1 (src/graded-laws.ts LaterSave): the save an attempt submitted is its item session's latest, so a grade read before a later save is refused at its write",
  },
  "Graded on a read": {
    source:
      "G5 §3 (src/ledger.ts GradedRead): every attempt's grade names the read it was computed from, written with it, so a completion grades on the pending grade's read (D4)",
  },
  "Graded on its predecessor": {
    source:
      "G5 §5 L4 (src/graded-laws.ts SkippedPredecessor): an attempt's grade followed its item session's latest processed attempt: none lies between the one it followed and it, and none precedes one graded on none",
  },
  "Graded with its attempt": {
    source:
      "G5 §3 L2 (src/graded-laws.ts UngradedAttempt): every attempt is processed or waits on a demand, in the write that records it: an answer's, a skip's or a sitting's end",
  },
  "In turn": {
    source: `${info}#DataCharacteristic_TestPart.Attr_navigation-mode (Table 5.159.4: 'the candidate [is restricted] to attempt each item in turn. Once the candidate moves on they are not permitted to return'): an attempt is of a presented member, and an individual linear part's member the candidate moved on from has its attempt, a simultaneous part's item sessions passing 'between the interacting and suspended states only' (Table 5.159.5) (src/test-laws.ts)`,
  },
  "Incident of a registration": {
    source: `${catIm} App. B Table B1.1, §7.3.8-10: every incident of a registration is of its request and of a section's operation (createSection, getSection, endSection), gapless from i = 1, each detail of its incident and its code minor fields gapless from m = 1 (spec reading cat-status; src/cat/registrations.ts CatSectionIncident)`,
  },
  "Incident of a session": {
    source: `${catIm} App. B Table B1.1, §7.3.8-10: every incident of a session is of its request and of a session's operation (createSession, submitResults, endSession), gapless from i = 1, each detail of its incident and its code minor fields gapless from m = 1 (spec reading cat-status; src/cat-sessions.ts CatSessionIncident)`,
  },
  "Item of the content": {
    source:
      "src/ledger.ts ItemStage: 'a sitting of one item, by its key, its item and its decision's seed', a document of the content the ledger extends",
  },
  "Item stage control": {
    source:
      "src/session-control.ts ItemStageSession: every item session of a stage no test sitting holds is delivered under its stage's control, the one the application's decision writes beside it (src/ledger.ts StageControl)",
  },
  "LUID bound": {
    source: `${catIm} §7.2.2 (LUID: 'The form of the LUID is unrestricted'): a section's and a session's identifier is non-empty text of at most 503 UTF-8 bytes, the bound of every key text the ledger holds, so an identifier past it is an invalid answer and never a row (spec reading cat-luid; spec reading key-text-length; src/cat/registrations.ts catLuid)`,
  },
  "Last beacon": {
    source:
      "src/delivery.ts LastBeacon: 'A sitting's last beacon: the last microsecond of a window, one before its end, so never past the last microsecond of the clock's top'",
  },
  "Latest window": {
    source:
      "src/sittings.ts PresenceLatest, PresenceSessionLast: each sitting with a presence window names its latest by ordinal and session, past which none of it stands (src/delivery.ts PastLatest), and each candidate session its last, a window of that session: the latest window's, and the window before each window that opens a later session, containments of their fields; the one window a sign of presence grows or is stale against, and the one a session's last sign is read from, each one key probe",
  },
  "Learner id": {
    source:
      "src/keys.ts LearnerId: 'an opaque text of one byte or more the application assigns ... of at most learnerIdBytes UTF-8 bytes' (69, edullm's Clerk user ids)",
  },
  "Least first": {
    source: `${info}#Enumerated_BaseTypeEnum (§8.14, BaseTypeEnum: 'pair' - 'The association is undirected so (A,B) and (B,A) are equivalent'): 'pair its two identifiers in code-point order, least and greatest, so the two orders of one pair are one value' (src/scalars.ts QtiValue)`,
  },
  "Level of a criterion": {
    source:
      "src/operands.ts LevelBound: a level a reply judged is of a criterion of its application's rubric version",
  },
  "Level within its top": {
    source:
      "src/operands.ts LevelBound: a level a reply judged is at most its criterion's top ('anything out of range is refused at the door', the rubric design of 2026-12-09)",
  },
  "Levels of a levels reply": {
    source:
      "src/ledger.ts OperatorLevel: levels are of an evaluation whose reply is a levels reply, never a zero-check's",
  },
  "Linear in order": {
    source: `${info}#DataCharacteristic_TestPart.Attr_navigation-mode (Table 5.159.4: 'A testPart in linear mode restricts the candidate to attempt each item in turn'): in a linear part every member before a presented member was presented, so presentations run in member order from the first, a skip being a presentation submitted with no response (Table 7.19.6); member order is the sitting's (src/sittings.ts MemberPlace): TestMember's place, but among a shuffling section's members their sitting's ranks (§5.98.1, ShuffleRank), sound while a delivered test holds no qti-selection, qti-pre-condition or qti-branch-rule and shuffles only sections of item refs none of which is fixed (src/delivery.ts undeliveredKinds; §5.159.7, §5.23, §5.98) (src/test-laws.ts LinearPreceding: each presented member's predecessor presented where both are of one linear part, which is every member of its part before it in turn)`,
  },
  "Linear never back": {
    source: `${info}#DataCharacteristic_TestPart.Attr_navigation-mode (Table 5.159.4: 'Once the candidate moves on they are not permitted to return'): a linear part's later presentation is never of a member before the earlier's in its sitting's order, stated with Linear in order as every presentation of a member before every presentation of the member its sitting places next in the same linear part (src/sittings.ts MemberPlace; src/delivery.ts LinearPresentations)`,
  },
  "Marks of a processed attempt": {
    source: "src/ledger.ts AttemptMark: a mark is of a processed attempt",
  },
  "Members placed": {
    source: `${info}#Data_Ordering (§5.98: 'If no ordering rule is given, assume that the elements are to be ordered in the order in which they are defined'; §5.98.1): every member of a sitting has its place in the sitting's order once it is owed one, and a place is of an owed member or a presented pool item: the take places the members before the test's first adaptive section, the write that presents a pool item places it, and the write that ends an adaptive section's candidate session, or its part, places the members after it up to the next adaptive section (spec reading cat-selected-presented; src/sittings.ts MemberPlace; src/test-laws.ts OwedMember, PlacedStatic)`,
  },
  Micros: {
    source:
      "src/sittings.ts Micros: 'A span of time in microseconds, the resolution of the database's instants, exactly, a whole numeric', twenty digits",
  },
  "Module held": {
    source: `${info}#DataCharacteristic_PortableCustomInteraction.Attr_module (§5.106.2: 'the Module Id which would be passed at runtime to the PCI API to dynamically load the Javascript module'), ${info}#DerivedCharacteristic_InteractionModule.Attr_primary-path (§7.17.2: 'provides the primary location from which to load the Javascript module') and ${info}#DerivedCharacteristic_InteractionModule.Attr_fallback-path (§7.17.3: 'the location from which to load the Javascript module if the module can't be loaded from the primary location'); implementation guide §3.7.12 (§3.7.12.1: 'a high stakes secure browser context where access is permitted only to files included in the QTI content package'; §3.7.12.2: 'A delivery engine MAY ignore any package relative locations which are not defined in the manifest of the QTI content package. A delivery engine MAY apply security rules to the URLs from which it will load Javascript files'): this delivery loads an item's PCI modules only from files the item names that its media policy serves, so every PCI of an item document names its module by its module attribute and lists it among its qti-interaction-modules by its id, and every module it lists has a primary-path or fallback-path in its package whose file is one of the item's ServedFile rows; a module a configuration file alone resolves, and a PCI with no module attribute, are refused; and ${info}#DataCharacteristic_InteractionModules.Attr_primary-configuration (§5.77.1-2: 'a JSON configuration file which describes the PCI module configuration to use for this interaction instance'): a configuration gives no location (reading \`pci-configuration-waits\`), the primary one the wait before a module's fallback (reading \`pci-wait-before-fallback\`), and the delivery reads every configuration a PCI writes, for that wait and for its validity, so every primary-configuration and secondary-configuration a PCI of an item writes is one of the item's ServedFile rows (src/module-held.ts ItemPci, ItemModule, PciEntryModule, LocatedModule, ItemConfiguration, ServedConfiguration)`,
  },
  Moment: {
    source:
      "src/sittings.ts TestMoment: 'Every instant of a sitting's candidate sessions, presentations and end is one clock, TestMoment's, whose child is the sitting'",
  },
  "Moment instant": {
    source:
      "src/sittings.ts TestMoment: 'each call on a sitting stamps one moment above every moment the sitting holds', the clock of its visits, suspensions, presentations and end",
  },
  "Moment key": {
    source:
      "src/sittings.ts TestMoment: each call on a sitting stamps one moment, so a sitting's visit and suspension are each one per instant",
  },
  "Moment of its test session": {
    source: "src/sittings.ts TestMoment: a moment of a sitting's test session (TestSession)",
  },
  "No stage after part end": {
    source: `spec reading part-end-closes; ${catIg} §4.2: no stage after the first is staged by an answer at or after its part's end, the closing submission's answer staging nothing (spec reading cat-part-end; src/cat-session-laws.ts StageAtPartEnd)`,
  },
  "Nonempty text": {
    source: `${info}#OpIsNull (§2.11, qti-is-null: 'Note that empty containers and empty strings are both treated as NULL'): 'A text of one character or more' (src/keys.ts someText), and a feedback that is no empty string (src/evaluations.ts Feedback)`,
  },
  "Nothing after a registration's end": {
    source: `${catIm} §5.2.3 (endSection: 'The delivery engine should not make any further requests related to the section or any session for the section'): no read of a registration is at or after its end and no incident after it: each of its writes after its first follows one that did not end it, its reads at writes that did not end it, its end at the write that did (src/cat/registrations.ts CatSectionMoment, CatSectionEnd); nor is a session's engine call: a request, a submission, and an end qti-pie wrote at a call are each at a call its write found its registration not ended, reading the end absent under the end row's own lock, shared, which every write of an end borrows exclusive (src/cat-sessions.ts CatSessionCall; src/cat/registrations.ts CatSectionEnd)`,
  },
  "Nothing after a session's end": {
    source: `${catIg} §4.2 ('the sessionIdentifier becomes invalid and no further requests should be made'); ${catIm} §5.3.2: no pool item of an ended session's section is presented after its end (src/cat-session-laws.ts PresentedAfterEnd)`,
  },
  "One acceptance a document": {
    source:
      "src/speech.ts SaidDocument: 'each spoken document of a published package plate's read-aloud accepted, by its key', @qti-pie/plate's saidSentences of the document's source accepting it (its QC level passed, each said part read to a script), however many sentences it says, one row a document",
  },
  "One admission a save": {
    source:
      "src/ledger.ts SavedOn, SavedFirst: what a save's admission read, one a save, by the save's key",
  },
  "One arm a version": {
    source:
      "src/rubrics.ts RubricAllAny, RubricKOfN: an all-of-any-of version's points and a k-of-n version's k, one a version",
  },
  "One attempt": {
    source: `${info}#DataCharacteristic_TestPart.Attr_submission-mode (Table 5.159.5; the overview: 'By definition the candidate can take one and only one attempt at each item'), and a non-adaptive item's max-attempts, 1 by default (${info}#DerivedCharacteristic_ItemSessionControl.Attr_max-attempts, Table 7.19.1: 'A value of 0 indicates no limit'): at most one attempt per member's item session, but a member whose item ref, in an individual part, sets max-attempts 0 (src/test-laws.ts, src/member-controls.ts)`,
  },
  "One budget a part": {
    source:
      "AfA PNP 3.0 Table 5.6, AdditionalTestingTime: 'Only one of the available options can be selected': a sitting's part has one applied limit, or the unlimited grant, never both (src/sittings.ts PartBudget, PartUnlimited; src/delivery.ts BudgetTwice)",
  },
  "One candidate data digest": {
    source: `${catIm} §5.3.1 (createSession: personalNeedsAndPreferences [0..1]): a session's PNP is sent once, at its creation, so its digest is one row a session, and none where the application gave the child none (spec reading cat-pnp-demographics-prior; src/cat-sessions.ts CatSessionPnp)`,
  },
  "One candidate session a section": {
    source: `${catIg} §3.3 ('when each candidate enters the adaptive section'): a candidate session is one sitting's passage through one adaptive section of its test, so a sitting holds at most one request and one session a section, each a row by (child, stage, section) (spec reading cat-session-scope; src/cat-sessions.ts CatSessionRequest, CatSession)`,
  },
  "One cap a pair": {
    source:
      "src/rubrics.ts RubricCap: at most one cap between a capped criterion and the criterion it is capped by (C6's answers, Q3)",
  },
  "One context value": {
    source:
      "src/ledger.ts SessionContext: the value the delivery engine bound for one of a sitting's test context declarations, 'written once by the application that binds it', one a declaration",
  },
  "One control a stage": {
    source: `${info}#DataCharacteristic_ItemSessionControl (§7.19, ItemSessionControl): 'src/ledger.ts StageControl: the item-session control an application's decision states for an item stage', one a stage`,
  },
  "One credit an attempt": {
    source:
      "src/ledger.ts AttemptCredit: a processed attempt's credit as its TypeScript grade computed it (D5), one an attempt",
  },
  "One criterion a name": {
    source: "src/rubrics.ts RubricCriterion: each criterion of a rubric version once, by its name",
  },
  "One criterion a rank": {
    source: "src/rubrics.ts RubricCriterion: a rubric version's criteria in rank order, one a rank",
  },
  "One decline a request": {
    source:
      "src/ledger.ts OperatorDecline: a declined evaluation, one a request, never a grade's input (2026-11-26: an all-declined essay stays Pending)",
  },
  "One demand an application": {
    source:
      "src/ledger.ts ApplicationDemand: one demand per application and attempt, its key the attempt's and the operator's place (`start`): a run demands an application it reached once, and a later run never again once it is evaluated",
  },
  "One end a part": {
    source: `${info}#DataCharacteristic_TestPart.Attr_submission-mode (Table 5.159.5: 'all submitted together at the end of the testPart'): 'PartEnd is a part's end', one a part of a sitting (src/sittings.ts)`,
  },
  "One end duration a session": {
    source:
      "src/ledger.ts EndDuration: each item session's presented time an ended sitting's grade read, one a session",
  },
  "One latest engine value": {
    source: `${catIg} §4.3.2 (test outcome processing 'may refer to the outcome variables reported by the CAT engine'): each variable an engine's report fed, of the test or of an item, has one latest feed, which every processing run starts it at, itself a feed of it, and no feed of it came after that one, by section, submission and the outcome's place in its answer (spec reading cat-engine-value-in-force; src/cat-sessions.ts CatTestOutcomeLatest, CatItemOutcomeLatest; src/cat-session-laws.ts CatTestFeed, CatItemFeed, FeedBesideLatest)`,
  },
  "One level a criterion": {
    source:
      "src/ledger.ts OperatorLevel: a levels reply's level of each criterion, one a criterion of its evaluation",
  },
  "One mark a value": {
    source:
      "src/ledger.ts AttemptMark: each value of a response at its place, one mark by the value's identity (D5)",
  },
  "One member a place": {
    source:
      "src/sittings.ts MemberPlace: 'No two members of a sitting share a place', so the order is total",
  },
  "One member a rank": {
    source:
      "src/sittings.ts ShuffleRank: 'No two members of a sitting share a rank, so the order is total'",
  },
  "One owner a test outcome": {
    source: `${catIg} §4.3.2 ('outcome variables which have already been set by one CAT engine may not be overwritten by a different CAT engine for a later adaptive section'): one engine, as the roster names engines, feeds each variable of a sitting's test, the engine of the sessions whose answers fed it (spec reading cat-outcome-merge; src/cat-session-laws.ts CatTestOutcomeOwner)`,
  },
  "One pending attempt a session": {
    source:
      "src/graded-laws.ts PendingTwice: an item session holds at most one attempt waiting on a demand, since no grade follows a pending predecessor (L4)",
  },
  "One pending member an attempt": {
    source:
      "src/ledger.ts EndPending: an attempt a part's end's grade read as pending, once an end",
  },
  "One place a member": {
    source: "src/sittings.ts MemberPlace: a member of a sitting takes one place in its order",
  },
  "One prior an attempt": {
    source:
      "src/ledger.ts GradedOn, GradedFirst: what an attempt's grade followed, one an attempt, by the attempt's key",
  },
  "One rank a member": {
    source: `${info}#Data_Ordering (§5.98.1, Ordering's shuffle: 'If 'true' causes the order of the child elements to be randomized'): a member of a shuffling section takes one rank in its sitting, which its take draws from its decision's seed (src/sittings.ts ShuffleRank)`,
  },
  "One read an attempt": {
    source:
      "src/ledger.ts GradedRead: the read a graded attempt's grade was computed from, its proof's readAt and the session's presented time, one an attempt (D4)",
  },
  "One read an end": {
    source:
      "src/ledger.ts EndRead: the read a part's end's grade was computed from, one a part's end",
  },
  "One recording a sentence": {
    source:
      "src/speech.ts SpeechRecording: 'the recording a said sentence's key plays, the SHA-256 of the recording file's bytes', one a key, which a re-voice moves to its new file under the key's own unit (SpeechKey)",
  },
  "One role a criterion": {
    source:
      "src/rubrics.ts RubricRole: an all-of-any-of version's role of a criterion, one a criterion",
  },
  "One rubric a demand": {
    source:
      "src/ledger.ts ApplicationRubric: the rubric version a demanded application grades against, one a demand",
  },
  "One rubric version": {
    source:
      "src/rubrics.ts RubricVersion: one version of a rubric family by its natural key (family, version), never changed: a new pairing is a new version (the rubric design of 2026-12-09)",
  },
  "One save an attempt": {
    source:
      "src/ledger.ts SubmittedSave: 'The save an attempt submitted', one an attempt, by the attempt's key",
  },
  "One seed an item of a stage": {
    source:
      "src/ledger.ts ItemStage: 'An application's item stage: a sitting that delivers its items as no test's members, each item by the stage's key and the item, with its decision's seed', each item's session derived (src/item-sessions.ts)",
  },
  "One sitting a stage": {
    source:
      "src/item-sessions.ts SittingStage: a stage is a test's sitting (TestSession) or an item stage (ItemStage), never both, so its item sessions are one sitting's",
  },
  "One stage a place": {
    source: `${catIm} §5.3.3 (submitResults returns nextItems, stageLength and sessionState once an answer): a session's stage s is one row, and its length and its state each one where the engine gave it (src/cat-sessions.ts CatStage, CatStageLength, CatSessionState)`,
  },
  "One test session a sitting": {
    source: `${info}#Main2p8 (§2.8: a test session is 'a group of assessment-items with an associated set of rules'): 'A stage that delivers a test holds one TestSession' (src/sittings.ts)`,
  },
  "One use a version": {
    source: "src/rubrics.ts RubricUse: each rubric version a package's publication carries, once",
  },
  "One value a field": {
    source: `${info}#Enumerated_CardinalityEnum (§8.17, CardinalityEnum: 'record' - 'a set of independent values each identified by its own identifier'): a record's field holds one cell, one a field (src/ledger.ts SnapshotRecord, StartRecord, TestOutcomeRecord)`,
  },
  "One value a place": {
    source: `${info}#Enumerated_CardinalityEnum (§8.17, CardinalityEnum: 'ordered'): 'an ordered's values at their places from 0, gapless', one value a place (src/ledger.ts)`,
  },
  "One verdict a document": {
    source:
      "src/ledger.ts CompileVerdict: 'the compile's verdict on each published item and test, by its document'",
  },
  "One verdict an unscored attempt": {
    source:
      "src/ledger.ts AttemptUnscored: an attempt processing's grade found unscored (every recorded place it reached declined), one an attempt",
  },
  "One weight a criterion": {
    source:
      "src/rubrics.ts RubricWeight: a weighted version's weight of a criterion, one a criterion",
  },
  "Ordered gapless": {
    source: `${info}#Enumerated_CardinalityEnum (§8.17, CardinalityEnum: 'ordered' - '[A,B,C] is equivalent to a similar one with value [C,B,A] whereas these two values would be considered distinct for containers with cardinality ordered'): 'an ordered's values at their places from 0, gapless' (src/ledger.ts)`,
  },
  "Outcome of a pool item": {
    source: `${catIg} §4.3.1 ('must never include ... items outside the adaptive section'): an outcome reported of an item is of a pool item of the session's section (spec reading cat-engine-outcomes; src/cat-session-laws.ts CatOutcomeScope)`,
  },
  "Outcome of an answer": {
    source: `${catIm} §7.1.9 (OutcomeVariable: identifier, cardinality, baseType [0..1], view, interpretation, longInterpretation, normalMaximum, normalMinimum, masteryValue, value); ${catIg} §4.3.2: every outcome and every engine context is of a valid answer, each gapless from 1, and every detail of its outcome (spec reading cat-engine-outcomes; src/cat-sessions.ts CatOutcome, CatEngineContext)`,
  },
  "Part clock": {
    source:
      "src/sittings.ts PartClock, PartStretch: one clock a sitting's part, its current stretch and its banked time, and each earlier stretch of it by its place n",
  },
  "Part of its test": {
    source:
      "src/sittings.ts PartEnd: 'the end of the sitting's test part whose element starts at `part` (pantry's `TestPart.start`)', a part of its sitting's test (src/part-ends.ts EndedPart)",
  },
  "Parts in turn": {
    source: `${info}#DataCharacteristic_Ordering (§5.98: 'The sequence starts with the first item of the first section of the first test part and continues through to the last item of the last section of the last test part. This sequence is constant throughout the test.'): a presentation of a member of a part has the end of the part before it, sound while a delivered test holds no qti-pre-condition or qti-branch-rule (src/delivery.ts undeliveredKinds; §5.159.7) (src/part-ends.ts PresentedPrior)`,
  },
  "Pending at its end": {
    source:
      "src/ledger.ts EndPending: a pending member of a part's end is a demanded attempt, read by that part's end",
  },
  "Piece end": {
    source:
      "src/delivery.ts PieceEnd: 'The end of a piece of a sitting's presence, one past its last microsecond: never past the last microsecond of the clock's top'",
  },
  "Piece start": {
    source:
      "src/delivery.ts PieceStart: 'The first microsecond of a piece of a sitting's presence: never before the clock's 0'",
  },
  "Place of its test session": {
    source:
      "src/sittings.ts MemberPlace: the place a member takes 'in its sitting's order', of a sitting's test session, so every law that reads places beside the sitting's test reads all of them; a place is keyed by its item's own package, which a qti-package: item ref names apart from the test's (spec reading package-item-ref), and 'Placed at its item ref' holds it to an item ref of the sitting's test",
  },
  "Placed at its item ref": {
    source:
      "src/sittings.ts MemberPlace: 'ref and section, its item ref's place in the test and its section's': a sitting's place is of an item ref of its test whose item, its package and its document, is the place's (pantry's ItemRefTarget, stored at the test package's founding: the test's own package or the one a qti-package: ref names, spec reading package-item-ref) and whose section is the place's (pantry's Node), each by its key (src/test-laws.ts PlacedRef)",
  },
  "Placed from the first": {
    source:
      "src/sittings.ts MemberPlace: 'the 1-based place the member ... takes in its sitting's order; and prior, the place before it': every place at least 1 and one more than its prior, and each prior of a place after the first a member's place, so a sitting's places are 1 to its count of members",
  },
  "Placed in order": {
    source: `${info}#Data_Ordering (§5.98: 'If no ordering rule is given, assume that the elements are to be ordered in the order in which they are defined'; §5.98.1, Ordering's shuffle: 'If 'true' causes the order of the child elements to be randomized'): a member placed after another in its sitting is after it in the test's order, by its item ref's place, but within one shuffling section by its sitting's rank, and within an adaptive section by presentation, which its engine orders (${catIm} §7.1.5.2; spec reading cat-sequence-index): an adaptive section's members are still after every member before the section and before every member after it (src/sittings.ts MemberPlace, ShuffleRank; src/test-laws.ts RefSteps, RankSteps)`,
  },
  "Placed item of its package": {
    source:
      "src/sittings.ts MemberPlace and SPEC-AUDIT SV-KEY-01 (an item is (package, path)): a sitting's place is of a document of its item's own package, the test's or the one a qti-package: item ref names (spec reading package-item-ref), MemberPlace (package, path) into pantry's Document",
  },
  "Presence moment": {
    source:
      "src/sittings.ts Moment: 'An end of a presence window: an instant on the database's clock in microseconds since the Unix epoch, from 0 to clockTop'",
  },
  "Presence of its test session": {
    source:
      "src/sittings.ts Presence: a window of presence is of a sitting's test session (TestSession)",
  },
  "Presence reading": {
    source:
      "src/sittings.ts Reading: 'A reading of the database's clock in microseconds since the Unix epoch, the instant a call's transaction began', one below Moment' top",
  },
  "Presence window": {
    source:
      "src/sittings.ts Presence, PresenceLatest, PresenceSessionLast: a sitting's windows keyed by their ordinal, its latest window and each candidate session's last by the sitting's key, one row a stretch of presence (the owner's presence design, 2026-11-23, option (ii)); no two overlap by 'Windows in turn'",
  },
  "Presented in a visit": {
    source:
      "src/sittings.ts TestPresented: 'the item the candidate is shown from its instant on', in a candidate session of the sitting",
  },
  "Presented in time": {
    source: `${info}#DerivedCharacteristic_TimeLimits.Attr_max-time (Table 7.40.2, 'This is the maximum duration, in seconds, allocated to the test'): no member of a timed part is presented, by the database's stamp, past the part's run-out and the in-flight grace, unless the part's time limits allow late submission (src/delivery.ts TimedPresentation, PartRunOut; src/ledger.ts LatePart)`,
  },
  "Presented item session": {
    source:
      "src/sittings.ts TestPresented: 'the item session entering the interacting state', an item session of the sitting",
  },
  "Prior data in turn": {
    source: `${catIm} §7.1.7 (PriorData: key [1], value [1]): a session's prior data pairs run gapless from k = 1 in the order sent; none carries a glossaryURI, which the application provides none of (spec reading cat-pnp-demographics-prior; src/cat-sessions.ts CatPriorData)`,
  },
  "Processed attempt": {
    source:
      "src/ledger.ts ProcessedAttempt: 'An attempt whose response processing ran', with QTI's built-in completion status after it",
  },
  "Rank of its test session": {
    source:
      "src/sittings.ts ShuffleRank: the rank a member takes 'in its sitting's order', of a sitting's test session",
  },
  "Ranked members only": {
    source: `${info}#Data_Ordering (§5.98: 'If no ordering rule is given, assume that the elements are to be ordered in the order in which they are defined'): a sitting's rank is of a member of a section of its test whose ordering shuffles, every other member presented at its place: its rank's section is its place's (src/sittings.ts ShuffleRank, MemberPlace), and that section shuffles (src/test-laws.ts RankedSection, SectionShuffle), each by its key`,
  },
  "Read after registration": {
    source: `${catIm} §5.2.2 (getSection 'may be made at any time after a successful Create Section request, as many times as required'), §7.1.6.1 [1..unbounded], §7.1.14.3 [1]: every read of a registration is of its CatSection, at a write of its registration and so at or after its request, its reads gapless from r = 1, each with its section's configuration and at least one item, and every detail of a read (src/cat/registrations.ts CatSectionRead)`,
  },
  "Read of an end": {
    source:
      "src/ledger.ts EndRead, EndDuration: a part's end's read is of that part's end, and an end's durations are of a sitting with an ended part",
  },
  "Read of its attempt": {
    source: "src/ledger.ts GradedRead: a read is of an attempt",
  },
  "Record declared": {
    source:
      "src/ledger.ts SnapshotRecord: 'a record response's fields in the snapshot', of a recorded variable its item declares of record cardinality",
  },
  "Recorded at its item": {
    source:
      "src/ledger.ts RecordedItemRef: every item ref stated to name an item that holds an application of a recorded class is an item ref that names an item (pantry's ItemRefTarget) whose item, in its own package, holds one (the registry's RecordedApplication; RecordedRefItem into RecordedItem)",
  },
  "Registered delivered": {
    source: `${catIg} §2, §2.2 ('When a QTI assessment test containing adaptive sections is registered'): a registration is of an adaptive section of a delivered test (spec reading cat-registration; src/delivery.ts)`,
  },
  "Registration ended once": {
    source: `${catIm} §5.2.3: a registration ends once, by CatSectionEndBy, of its request; one retired or unknown is of a CatSection, one failed of a request createSection answered with none, so of no CatSection (spec reading cat-unknownobject; spec reading cat-engine-failure; src/cat/registrations.ts CatSectionEnd)`,
  },
  "Registrations in turn": {
    source:
      "spec reading cat-registration: a section's registrations run gapless from n = 1, and request n + 1 is of the end of n, written at an earlier instant since a request is at its own registration's first write, so a section has at most one registration that has not ended (src/cat/registrations.ts CatSectionRequest, CatSectionEnd, CatSectionMoment)",
  },
  "Reply feedback": {
    source:
      "src/ledger.ts OperatorFeedback: a replied evaluation's 'feedback, where the reply's is no empty string, which is QTI's NULL', of an evaluation whose outcome is the replied arm",
  },
  "Reported attempt processed": {
    source: `${catIg} §2.4 ('The results sent to the CAT engine include the values set in the Step 2 processing'), §4.3.1: every reported attempt is a ProcessedAttempt of its item at its instant (a skip's DefaultSubmission among them), committed at or before its submission's claim, of a submission of the session, its item a pool item of the session's section (spec readings cat-processed-before-submit, cat-skipped-item; src/cat-sessions.ts CatSubmissionAttempt; src/cat-session-laws.ts)`,
  },
  "Reported once": {
    source: `${catIg} §4.3.1 (a report holds every item attempted): an item's closing attempt is first reported by one submission, and reported by every later one from then on, so the first is one row an item and sitting (spec reading cat-flow; src/cat-sessions.ts CatSubmissionAttempt)`,
  },
  "Response in time": {
    source: `${info}#DerivedCharacteristic_TimeLimits.Attr_allow-late-submission (Table 7.40.3: 'The allow-late-submission attribute regulates whether a candidate's response that is beyond the max-time should still be accepted', 'Default = "false".'): a response the candidate gave to a member of a timed part whose time limits allow no late submission, each part's own, arrived, by the database's stamp, by the instant the part's time ran out and the in-flight grace past it (src/delivery.ts TimedResponse, PartRunOut; src/ledger.ts LatePart)`,
  },
  "Role of a criterion": {
    source: "src/rubrics.ts RubricRole: a role is of a criterion of its version",
  },
  "Rolled below its budget": {
    source: `${info}#DerivedCharacteristic_TimeLimits.Attr_max-time (Table 7.40.2, 'This is the maximum duration, in seconds, allocated to the test'): a timed part's clock closes a stretch only below the part's applied limit, its banked time below it, so its run-out lies in its current stretch and reads in one probe (src/delivery.ts BankedBudget, PartRunOut)`,
  },
  "Rubric of a demand": {
    source: "src/ledger.ts ApplicationRubric: a fact of the run, beside its demand",
  },
  "Rubric of its package": {
    source:
      "src/ledger.ts ApplicationRubric: the rubric version an application grades against is one its package's publication carried (RubricUse)",
  },
  "Rubric published": {
    source:
      "src/ledger.ts ApplicationRubric: the rubric version an application grades against is a published version, read as the sealed content it is",
  },
  "Rubric version from 1": {
    source:
      "src/rubrics.ts RubricVersion: a family's versions are numbered from 1 (C6's answers, Q1)",
  },
  "Run after the end": {
    source: `${info}#DataCharacteristic_OutcomeProcessing (§5.102: 'The values of the test's outcome variables are always reset to their defaults prior to carrying out the instructions'): a test's outcome processing runs once its sitting has ended (src/part-ends.ts SittingEnd), the value its run after every submission would leave while a delivered test holds no test feedback, qti-pre-condition or qti-branch-rule that reads one mid-test (docs/spec-readings.md outcome-once-at-sitting-end)`,
  },
  "Run instant": {
    source:
      "src/ledger.ts TestOutcomeRun: 'one run, by its sitting and its instant, a clock whose child is the sitting, stamped by the insert that adds it'",
  },
  "Run of its test session": {
    source:
      "src/ledger.ts TestOutcomeRun: 'one run, by its sitting and its instant', a run of the sitting's test session's outcome processing",
  },
  "Said document spoken": {
    source:
      "src/speech.ts SaidDocument: a document read-aloud accepted is an item, a stimulus or a test of its package (spokenRoots), pantry's Document, the documents plate reads aloud, written by the transaction that founds the package (src/publication.ts)",
  },
  "Said in its document": {
    source:
      "src/speech.ts SaidSentence: a said sentence is of a document of its package read-aloud accepted, a SaidDocument, written beside it by the transaction that founds the package (src/publication.ts)",
  },
  "Said sentence of a document": {
    source:
      "src/speech.ts SaidSentence: 'each said sentence of a published document, by its key', @qti-pie/plate's saidSentences of the document's source, the key the SHA-256 of its script (@qti-pie/plate/speech/key), one row a document and a key however often the document says it",
  },
  "Saved on its session's latest attempt": {
    source:
      "src/graded-laws.ts MovedUnderSave: no attempt lies between the attempt a save's admission read and the save, so a moved session refuses the save as stale",
  },
  "Saved with its admission": {
    source:
      "src/graded-laws.ts UnadmittedSave: every save names its admission (SavedOn or SavedFirst), so none is stored that saveSitting did not admit",
  },
  "Scored by its engine": {
    source: `${catIg} §4.3.2 ('If an outcome variable is to be provided by the CAT engine then the outcome variable should be declared as external-scored ... with a value of externalMachine'): an externalMachine outcome bars no item from Servable, since whether an engine scores it is a fact of a session, not of the item, which tests of any package may pool (spec reading package-item-ref); this law is its one bar, at the session: every item session of an item declaring one is its sitting's place of a pool item of its test, so a take of it alone or a static member's is refused, and the sessions served for credit are those a pool place holds (spec reading cat-engine-value-in-force; src/servable.ts EngineScoredSession; src/test-laws.ts PoolPlace)`,
  },
  "Section LUID unique": {
    source: `${catIm} §7.2.2 (an LUID 'must be unique for the set of Section and Session interactions between the consumer and the CAT Engine'): an engine never hands out one section identifier twice, CatSection (engine, identifier) a key (spec reading cat-luid)`,
  },
  "Section answers its request": {
    source: `${catIm} §5.2.1 (createSection returns the sectionIdentifier): every CatSection is of a CatSectionRequest of the same engine, written in its request's one write, and every request is answered as it says, by a section where createSection answered one and by a failed end where it answered none (src/cat/registrations.ts CatSection, CatSectionRequest)`,
  },
  "Served for credit": {
    source:
      "src/servable.ts: 'every item session is of an item served for credit, so an item outside the verdict ... is stored as written and never served (Conformance §3)'; an outcome declared external-scored externalMachine is no item's bar here, its sessions held to a pool place by Scored by its engine alone, a session-level law (CAT 1.0 IG §4.3.2)",
  },
  "Session LUID unique": {
    source: `${catIm} §7.2.2 (an LUID 'must be unique for the set of Section and Session interactions'): an engine never hands out one session identifier twice, CatSession (engine, identifier) a key (spec reading cat-luid)`,
  },
  "Session answers its request": {
    source: `${catIm} §5.3.1 (createSession returns the sessionIdentifier): every CatSession is of a CatSessionRequest, and its engine is the engine of the registration the request names (src/cat-sessions.ts CatSession; src/cat-session-laws.ts CatSessionEngine)`,
  },
  "Session context of its test session": {
    source: `${info}#Data_ContextDeclaration (Table 5.34, ContextDeclaration: 'Context variables are typically used to inject the 'context' under which an item or test session is operating'): a value the delivery engine bound for a sitting's context declaration (src/ledger.ts SessionContext)`,
  },
  "Session ended once": {
    source: `${catIg} §4.2: a session ends once, by CatSessionEndBy, after its s submissions: one unavailable has no request and every other is of one, and no submission of it is numbered past its s (spec readings cat-session-end, cat-engine-failure; src/cat-sessions.ts CatSessionEnd; src/cat-session-laws.ts)`,
  },
  "Session in an adaptive section of its test": {
    source: `${catIg} §3.3 ('when each candidate enters the adaptive section'): every candidate session, requested or unavailable, is of an AdaptiveSection of its sitting's test (spec reading cat-session-scope; src/cat-session-laws.ts CatSessionSection)`,
  },
  "Session on a usable registration": {
    source: `${catIg} §2.2 ('must be in agreement'); ${catIm} §5.2.2: a session request names a registration of its section that answered with a CatSection, and a session's every call is on its request's; that it was usable at its step's read is its program's, and that it had not ended by the call's write is held by the call's read of its end (spec reading cat-pool-agreement; src/cat-session-laws.ts CatSessionRegistration; src/cat-sessions.ts CatSessionCall)`,
  },
  "Shown before saved": {
    source: `${info}#Main2p2 (§2.2.1: 'The initial state of an item session represents the state after it has been determined that the item will be delivered to the candidate but before the delivery has taken place'; §2.3: 'The body must be presented to the candidate when the associated item session is in the interacting state. In this state, the candidate must be able to interact with each of the visible interactions and therefore set or update the values of the associated response variables'): a save is of a member the candidate was shown, in any part (src/test-laws.ts)`,
  },
  "Shuffled members ranked": {
    source: `${info}#Data_Ordering (§5.98.1, Ordering's shuffle: 'If 'true' causes the order of the child elements to be randomized'): every member of a sitting's shuffling section has its rank from the write that places it, the take's or, past an adaptive section, the end of that section's candidate session, each drawn from the sitting's decision seed, so its order is drawn once (src/sittings.ts ShuffleRank; src/test-laws.ts ShuffledMember)`,
  },
  "Single value": {
    source: `${info}#Enumerated_CardinalityEnum (§8.17, CardinalityEnum: 'single' - 'a cardinality of single i.e. a single value'): a single variable's relation holds one row a variable, its value (src/ledger.ts SnapshotSingle: 'one row a variable')`,
  },
  "Sitting control from its test": {
    source: `${info}#DataCharacteristic_ItemSessionControl (§7.19: 'a setting at qti-test-part level affects all items in that part unless the setting is overridden at the qti-assessment-section level or ultimately at the individual qti-assessment-item-ref'): a test sitting holds no stage control, its members' controls are its test's (src/session-control.ts SittingStageControl)`,
  },
  "Sitting key": {
    source:
      "src/keys.ts SittingKey: a sitting's key, the opaque nonnegative bigint the application assigns the sitting it serves a learner in, which every ledger relation of a sitting holds as stage",
  },
  "Sitting order": {
    source:
      "src/delivery.ts SittingOrder: 'Two instants of a sitting, by what they are: `earlier` must come before `later`, or be the same instant where `strict` is false'",
  },
  "Snapshot instant": {
    source:
      "src/ledger.ts ResponseSnapshot: 'A snapshot's instant is its clock, stamped by the insert that adds it, greater than every instant of its session'; its facts and its values hold that instant",
  },
  "Snapshot of its session": {
    source:
      "src/ledger.ts ResponseSnapshot: 'the response and outcome values an item session held at an instant'",
  },
  "Some attempt": {
    source: `${info}#DataCharacteristic_ItemSessionControl.Attr_max-attempts (Table 7.19.1, 'Normally this is 1'): a stage's control allows at least one attempt, so every item session of the stage can close (src/ledger.ts StageControl)`,
  },
  "Some occurrence": {
    source: `${info}#Enumerated_CardinalityEnum (§8.17, CardinalityEnum: 'multiple' - 'containers may contain multiple occurrences of the same value'): 'a multiple's distinct values, each with how many times it occurs' (src/ledger.ts), at least once`,
  },
  "Stage holds items": {
    source: `${catIm} §7.1.8.1 (NextItems.itemIdentifiers [1..unbounded]): a stage's items run gapless from i = 1, at least one, each of its stage, as are its length and its state (spec reading cat-all-parameters; src/cat-sessions.ts CatStageItem)`,
  },
  "Stage length bound": {
    source: `${catIg} §4.2 (stageLength: 'It must be less than or equal to the itemIdentifiers list length'): a stage's length of at least 1 names one of its items' places, so with its items gapless it is at most their number (spec reading cat-stage-length; src/cat-sessions.ts CatStageLength)`,
  },
  "Stage of an answer": {
    source: `${catIm} §5.3.3: a stage after the first is the answer to the submission of its number, never to a closing one, after which no stage is presented (spec reading cat-part-end; src/cat-sessions.ts CatStage; src/cat-session-laws.ts ClosingStage)`,
  },
  "Staged from the pool": {
    source: `${catIg} §2.2 (the engine's pool is the section's); ${catIm} §7.1.8.1: every item a stage lists is a pool item of its session's section, by its identifier (spec reading cat-item-identifiers; src/cat-session-laws.ts CatStagedItem)`,
  },
  "Status of its kind": {
    source: `${catIm} App. B Table B1.1, §7.3.8-10: over registration and session incidents alike, an incident of kind warning has the status success with severity warning, of kind failure the status failure or unsupported with severity status or error, and of kind invalid the rule its answer broke, which no other kind has, with a status exactly where the rule is not statusTerm (a status outside the IM's vocabularies has none to record); an incident's status is the one it says it carries; a code minor field and a description are of a status (spec reading cat-status; src/cat/registrations.ts CatSectionIncident; src/cat-sessions.ts CatSessionIncident)`,
  },
  "Stretches in turn": {
    source:
      "src/sittings.ts PartStretch: a part clock's stretches run gapless from 0 up to its current one, each in the window after the one before it, a containment of each stretch's place and window before its own into the earlier stretch's (src/delivery.ts ClockStep, ClockAhead)",
  },
  "Submission answers its claim": {
    source: `${catIm} §5.3.3 (submitResults): every CatSubmissionAnswer is of a CatSubmission, the claim written before the call (spec reading cat-not-idempotent; src/cat-sessions.ts CatSubmissionAnswer)`,
  },
  "Submissions in turn": {
    source: `${catIg} §3.4; ${catIm} §4.4 ('The CAT Service ... one outstanding request'): a session's submissions run from s = 1, the first after its creation and each later one after the answer to the one before it; a closing submission is one of them (spec reading cat-one-outstanding; src/cat-sessions.ts CatSubmission, CatSubmissionClosing, CatSubmissionAnswer)`,
  },
  "Submitted by an attempt": {
    source:
      "src/ledger.ts SubmittedSave: the save an attempt submitted, named by an attempt (a snapshot of kind attempt)",
  },
  "Submitted save": {
    source:
      "src/ledger.ts SubmittedSave: 'the instant of the save, of the attempt's own item session, whose values are the attempt's responses' (a snapshot of kind save)",
  },
  "Submitted together": {
    source: `${info}#DataCharacteristic_TestPart.Attr_submission-mode (Table 5.159.5: 'simultaneous ... all submitted together at the end of the testPart'): a simultaneous part's attempts exist only with that part's end (PartEnd), and its end submits every member of it the candidate was shown (src/test-laws.ts)`,
  },
  "Suspension of a visit": {
    source:
      "src/sittings.ts TestSuspension: 'a TestSuspension ends one' candidate session, a visit of the sitting",
  },
  "Test ends with its last section": {
    source: `${catIg} §4.2 ('the sessionIdentifier becomes invalid and no further requests should be made'): the session of a test's last adaptive section, one no member and no part follows, ends only with its part, the test's last, so a sitting left nothing to present is never left live; where the session ends on its own the write ends the part by event (spec reading cat-session-end; the coordinator's ruling C1, 9 Dec; src/cat-session-laws.ts LastSectionEnd)`,
  },
  "Test snapshot of its session": {
    source:
      "src/delivery.ts TestSnapshot: a test member's response snapshot is one taken inside a candidate session of its sitting (SessionSnapshot)",
  },
  "Timed part budgeted": {
    source: `${info}#DerivedCharacteristic_TimeLimits (§2.8.5, 'the durations may be changed depending on the relevant accessibility values in the Personal Needs & Preferences settings for the learner'): every timed part of a sitting has its applied limit or its unlimited grant, stated by the application at the take (src/delivery.ts TimedSittingPart, PartAllowance)`,
  },
  "Unended sitting key": {
    source:
      "src/results.ts UnendedSitting: 'At most one per child and test (its key, below): a second take while one stands unended is a fact that did not happen'",
  },
  "Unfinal ended": {
    source:
      "src/results.ts SettledSitting ⊆ SittingFinal: an ended sitting with no attempt not final is final, so each sitting awaiting evaluation (AwaitingEvaluation) holds an attempt not final",
  },
  "Unscored a processed attempt": {
    source:
      "src/ledger.ts AttemptUnscored: an unscored attempt is a processed one, its grade's verdict",
  },
  "Usage data and metadata as referenced": {
    source: `${catIm} §7.1.14.1-2 [0..1]; ${catIg} §2.2, §4.1: a registration's request carries a usage data digest exactly where its section has an AdaptiveRef of role usagedata, and a metadata digest exactly where it has one of role metadata (spec reading cat-usagedata; spec reading cat-metadata-file; src/cat/registrations.ts CatSectionRequestUsagedata, CatSectionRequestMetadata)`,
  },
  "Use of a package": {
    source: "src/rubrics.ts RubricUse: a use is of a published package",
  },
  "Use of its version": {
    source:
      "src/rubrics.ts RubricUse: a package's use of a version carries the version's digest, so a version published again with other content is refused",
  },

  "Value digest": {
    source:
      "src/ledger.ts imaged: a multiple's member is keyed by `image`, the SHA-256 of its cell's identity (`QtiValue.digest`: its tag and each field's image, a float by its IEEE 754 bits with every NaN one, a text by its length-prefixed UTF-8), which PostgreSQL generates from the value, so a value too wide for a B-tree entry is keyed by its 32 bytes and two members are one exactly where the cell's equality holds them one",
  },
  "Value in its header": {
    source:
      "src/ledger.ts: a value's row is in the relation of its declared cardinality beside its header ('Snapshot<Single|Multiple|Ordered|Record>' and TestOutcome's alike), so a value's row has its header's",
  },
  "Values of an outcome": {
    source: `${catIm} §7.1.9.3 (baseType [0..1]: absent for a record), §7.1.19, §7.3.2: an outcome's values run gapless from v = 0, a single one has at most one, a record's every value has its field and no other's has one, a non-record outcome has its base type and every value of it has that base type as its tag (spec reading cat-value-forms; src/cat-sessions.ts CatOutcomeValue, CatOutcomeValueField, CatOutcomeBaseType; src/cat-session-laws.ts CatValueTag)`,
  },
  "Visits between suspensions": {
    source: `${info}#Main2p2 (§2.2.1: 'At the end of a candidate session the item may be placed into the suspended state ready for the next candidate session'): each later candidate session follows a suspension of the one before it (src/sittings.ts TestVisit)`,
  },
  "Weight of a criterion": {
    source: "src/rubrics.ts RubricWeight: a weight is of a criterion of its version",
  },
  "Window in its session": {
    source: `${info}#Main2p2 (§2.2.2.2: a session's duration excludes 'any time the session was in the suspended state'): a presence window lies in one candidate session, by its place k, its first sign at or after the session's start, which it records (a containment into the session's visit and a row check), and its session's last window ends at or before its suspension (src/delivery.ts WindowSuspension), so no window spans one`,
  },
  "Windows in turn": {
    source:
      "src/sittings.ts Presence: a sitting's presence windows run gapless from ordinal 0, each starting at or after the end of the one before it and in its candidate session or a later one, so no twooverlap and their ordinals are their order: each window records the end and session of the one before it, a containment of those fields into that window's and row checks of its own",
  },
  "Withdrawn at an administration's end": {
    source: `${catIg} §3.5 ('a candidate session should be aborted, exceptionally'); ${catIm} §5.3.2, §2.4: a session ends withdrawn only where an administration ended its part (PartEnd by event), at or after that end, and no session of a part ended so has a closing submission (spec reading cat-part-end; src/cat-session-laws.ts WithdrawnPart, WithdrawnAtPartEnd, ClosingAtEventEnd)`,
  },
} as const satisfies Readonly<Record<string, LedgerLaw>>;

/**
 * The name of a law of the ledger's catalog.
 */
export type LedgerLawName = keyof typeof ledgerLaws;

/**
 * A declaration with its law's catalog entry, grizzle's `law` of the name and its source: a
 * statement, a relation (its primary key's law), a generated field or a text type (its pattern's).
 *
 * @param name The law's name in {@link ledgerLaws}.
 * @param declaration The declaration the law comes from.
 * @returns The declaration's copy, carrying the entry, which the level declares and reads.
 */
export const named = <const S extends Parameters<typeof g.law>[1]>(
  name: LedgerLawName,
  declaration: S,
): S => g.law({ name, source: ledgerLaws[name].source }, declaration);
