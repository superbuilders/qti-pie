/**
 * A sitting's CAT 1.0 candidate sessions in the ledger (docs/cat/resources.md, "ledger: candidate
 * sessions"): one sitting's passage through one adaptive section of its test (reading
 * `cat-session-scope`), keyed `(child, stage, section)`, `section` the adaptive section's place in
 * its test document (`AdaptiveSection.section`, the key `MemberPlace.section` uses), its test its
 * sitting's (`TestSession`). The learner is the unit, as every sitting fact's (`#ledger.ts`), so a
 * session's facts and its sitting's take turns.
 *
 * The engine answers in process, a pure synchronous function (`#ledger/cat/seam.ts`), so a call's
 * claim, the call and its answer are one write: a request and its answer, or a submission and its
 * answer, commit together or not at all, and no request is ever outstanding between two writes.
 * Facts whose instant is their claim's carry none of their own (`CatSession`,
 * `CatSubmissionAnswer`, `CatSessionAbort`): the claim's `at` is theirs. Every `at` here is a
 * moment of the sitting's clock (`TestMoment`), stamped beside its insert, so a session's facts are
 * ordered as they were committed ("Every moment the sitting's").
 *
 * - **CatSessionRequest** `(child, stage, section) → at, n`: the claim of `createSession`, naming the
 *   registration `n` of the section it is sent on (`CatSectionRequest`), the one the step's read
 *   found usable when the candidate reached the section (`CatSectionUsable`).
 * - **CatSessionPnp** `(child, stage, section) → digest`: the SHA-256 of the PNP document the request
 *   sent as its `personalNeedsAndPreferences`, afa-pnp's canonical text in UTF-8 before its Base64,
 *   where the application gave the child one; no demographics are sent (reading
 *   `cat-pnp-demographics-prior`, Bjorn's decision D1).
 * - **CatPriorData** `(child, stage, section, k) → key, value`: each prior data pair sent, `k` from
 *   1, none with a `glossaryURI`, since the application provides none (IM §7.1.7).
 * - **CatSession** `(child, stage, section) → engine, identifier`: `createSession` succeeded: the
 *   engine's `sessionIdentifier`, as text (reading `cat-luid`), and the registration's engine.
 * - **CatStage** `(child, stage, section, s)`: stage `s` arrived, `s` = 0 `createSession`'s and `s` ≥
 *   1 the answer to submission `s`; **CatStageItem** `(…, s, i) → item` its `i`-th item identifier
 *   as the engine sent it, `i` from 1, repeats kept (reading `cat-repeats`); **CatStageLength**
 *   `(…, s) → length` its `stageLength` where given; **CatSessionState** `(…, s) → state` the
 *   `sessionState` that came with it, verbatim (reading `cat-session-state`).
 * - **CatSubmission** `(child, stage, section, s) → at, takenAt`: the claim of the `s`-th
 *   `submitResults`, `s` from 1, and the instant, in microseconds on the database's clock, its step
 *   read the sitting, the datestamp of the `TestResult` it sent (reading `cat-datestamps`): the
 *   claim's own `at` is stamped by its write, after the engine answered; **CatSubmissionClosing**
 *   `(…, s)`: it is its part's end's closing submission (reading `cat-part-end`);
 *   **CatSubmissionAnswer** `(…, s)`: its answer was a success and valid.
 * - **CatSubmissionAttempt** `(child, stage, package, path) → section, s, at`: the submission that
 *   first reported the pool item `path`, and the instant of the processed attempt that closed it
 *   (reading `cat-processed-before-submit`), one an item and sitting ("Reported once").
 * - **CatOutcome** `(child, stage, section, s, o) → identifier, cardinality` and its details: the
 *   `o`-th outcome variable the answer to submission `s` reported, in the order qti-pie applies
 *   them (reading `cat-engine-outcomes`), each detail a row of its own where the engine gave it (IM
 *   §7.1.9); **CatEngineContext** `(…, s, j) → sourceId, identifier` the answer's `Context` session
 *   identifiers.
 * - **CatOutcomeFeeds** `(child, stage, section, s, o, target)`: the variable of the outcome's scope,
 *   its item or the test, it feeds, by identifier, and **CatOutcomeIgnored** `(…, o) → cause` why
 *   it feeds none: the merge's answer for it (`#ledger/cat-merge.ts` mergedOf; reading
 *   `cat-outcome-merge`), which the answer's write stores beside the outcome ("Feeds its scope").
 * - **CatTestOutcomeLatest** `(child, stage, target) → section, s, o` and **CatItemOutcomeLatest**
 *   `(child, stage, path, target) → section, s, o`: the report that last fed a variable of the
 *   test, or of the item whose document is `path`, which every processing run starts it at (reading
 *   `cat-engine-value-in-force`). Open (`mutable`): each answer's write puts the last of its feeds
 *   of each variable it feeds, since no earlier answer's is later ("One latest engine value").
 * - **CatSessionEnd** `(child, stage, section) → at, by, s`: the session is over for the sitting, by
 *   `CatSessionEndBy`, after `s` submissions; **CatSessionAbort** `(…)`: `endSession` succeeded.
 * - **CatSessionCall** `(child, stage, section, at) → n`: the write at `at` called the session's
 *   engine, on its request's registration `n`, which had not ended. The write reads that
 *   registration's end absent under the end row's own lock, shared (`#ledger/cat/registrations.ts`
 *   CatSectionEnd), and holds this row only where it found none, and every claim of a call is at
 *   one ("Nothing after a registration's end"): a request, a submission, and an end qti-pie wrote
 *   at a call (`abandoned`, `platform`, `withdrawn`). So a call whose registration ended after its
 *   step's read is refused by that law, which the graded write answers as stale
 *   (`#ledger/grading/shell.ts`).
 * - **CatSessionIncident** `(child, stage, section, i) → at, operation, kind` and its details: the
 *   session's `i`-th incident, of a session's operation (reading `cat-status`), its status of its
 *   kind as a registration's incident's is.
 *
 * The laws here are the ones a stored row's own fields state (keys, containments within the level,
 * row checks); those that join a session to its sitting, its test or its pool are the delivery
 * level's (`#ledger/cat-session-laws.ts`).
 *
 * @module
 */









































export * from "#ledger/cat-sessions.schema.ts"
