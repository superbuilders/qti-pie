/**
 * A sitting's CAT 1.0 candidate sessions' laws over their sitting, its test and its pool
 * (docs/cat/laws.md, "Candidate sessions"), in the delivery level: rules over queries of the
 * ledger's stored relations (`#ledger/cat-sessions.ts`, `#ledger/sittings.ts`) and pantry's
 * adaptive section views (`AdaptiveSection`, `AdaptivePoolItem`), each a law a session's own rows
 * cannot state, since it joins the session to its sitting's test:
 *
 * - **Session in an adaptive section of its test**: every session, requested or `unavailable`, is of
 *   an adaptive section of its sitting's test (reading `cat-session-scope`).
 * - **Session on a usable registration** and **Session answers its request**: a request names a
 *   registration of its section that answered (`CatSection`), and its session carries that
 *   registration's engine; that the registration was usable at the step's read is its program's.
 * - **Staged from the pool**: every item a stage lists is a pool item of its section, by its
 *   identifier (reading `cat-item-identifiers`).
 * - **Stage of an answer** and **End by engine at an answer**: a closing submission's answer, and the
 *   answer its engine ended the session at, stage nothing.
 * - **Session ended once**: one `unavailable` has no request, and no submission is numbered past its
 *   session's end.
 * - **Nothing after a session's end** and **No stage after part end**: no pool item of an ended
 *   session's section is presented after its end, and no answer at or after its part's end stages.
 * - **Withdrawn at an administration's end**: a session ends `withdrawn` only where an administration
 *   ended its part (`PartEnd.by` `event`), at or after that end, and such a part's sessions have no
 *   closing submission (reading `cat-part-end`).
 * - **Test ends with its last section**: the session of a test's last adaptive section, one no member
 *   and no part follows, ends only with its part, the test's last: where it ends on its own
 *   (`engine`, `unavailable`, `section`, `lost`, `abandoned`) nothing is left to present, and its
 *   write ends the part by `event` (`#ledger/grading/writes.ts` finishEndOf), so no sitting is left
 *   live with nothing servable.
 * - **Reported attempt processed**: a reported attempt closed at or before its submission's claim, of
 *   a pool item of the session's section (its being a `ProcessedAttempt` is the ledger's).
 * - **Outcome of a pool item** and **Values of an outcome**: an outcome of an item is of a pool item
 *   of the section, and a non-record outcome's every value has its base type.
 * - **Feeds its scope**: the merge (`#ledger/cat-merge.ts`) fed or ignored every outcome, never both;
 *   what it fed is its own, which the merge oracle tests (`#ledger/cat-merge.test.ts`).
 * - **One owner a test outcome**: one engine feeds a variable of the test, the engine of the sessions
 *   whose answers fed it (reading `cat-outcome-merge`).
 * - **One latest engine value**: each variable fed, of the test or of an item, has its latest feed,
 *   itself a feed of it, and no feed of it came after that one (reading
 *   `cat-engine-value-in-force`).
 * - **Final after the engines**: a sitting is final only once every session it requested ended
 *   (reading `cat-processing-order`).
 * - **Status of its kind**: an incident of an answer whose status is outside the IM's vocabularies
 *   records no status (its other halves are `#ledger/cat-sessions.ts`'s row laws).
 *
 * Every relation here is derived and stores nothing; a law named "empty" holds its relation empty
 * by a row check no row meets.
 *
 * @module
 */







export * from "#ledger/cat-session-laws.schema.ts"
