/**
 * A test session's laws (IMPL-TESTOP, after D2:
 * `out/grading-sql/alphatest/02-test-outcome-processing.md` §2.2), in the delivery level: rules
 * over queries of the ledger's stored relations (`#ledger.ts`, `#sittings.ts`) and pantry's test
 * views (`#test-content.ts`), each read from QTI 3.0.1's information model (`info301.txt`), its
 * class texts:
 *
 * - A sitting's item sessions are exactly its test's members by construction: each is derived from
 *   its test session and its test's members (`#ledger/item-sessions.ts` ItemSession), one per item
 *   ref, each named by the item its ref names, in the item's own package (IMPL-TESTS'
 *   `TestMember.itemPackage` and `TestMember.document`; SV-KEY-01: an item is `(package, path)`),
 *   the test's or the one a `qti-package:` ref names (spec reading `package-item-ref`), its
 *   identifier its item's (§4.1.1) and unique within the test (§4.2.1). So every row keyed by an
 *   item session (a place, a rank, a presentation, a snapshot) is keyed by the item's package, and
 *   every rule that reads the test's rows beside it reads them at its sitting's test session's. "If
 *   no selection rules are given it must be assumed that all elements are to be selected" (Table
 *   5.129, info:42753), and a delivered test selects nothing (`DeliveredTest`).
 * - **One attempt**: at most one attempt per member's item session, but an unlimited member's. In a
 *   simultaneous part "By definition the candidate can take one and only one attempt at each item"
 *   (the overview, info:5376, from TestPart's `submission-mode`, Table 5.159.5); in an individual
 *   part a non-adaptive item's `max-attempts` is 1 by default (Table 7.19.1), and only an item
 *   ref's own `max-attempts` 0, "no limit", lifts it (`#ledger/member-controls.ts`).
 * - **Submitted together**: in a simultaneous part, "the candidate's responses are all submitted
 *   together at the end of the testPart" (TestPart's `submission-mode`, Table 5.159.5): every
 *   attempt of such a member has its part's end (`PartEnd`), and an ended part's every presented
 *   member has its attempt (an item session's attempt begins when it is presented, so a presented
 *   member goes to its part's end with one).
 * - **Closed with its part**: an individual nonlinear part's end ends the attempt of every member of
 *   it the candidate was shown, each begun at its presentation, so every write of such an end
 *   closes them in its own statement (§4.6: an attempt ends "in response to some expected event,
 *   such as the end of a test"), and no member it submits is left open past it, which no later
 *   write could close ("Ended part never saved", `#ledger/part-ends.ts`).
 * - **Closed answer never rewritten**: no response snapshot of a member that takes one attempt
 *   follows that attempt (§5.79: in the closed state "the interactions must be disabled so as to
 *   prevent the candidate from setting or updating the values of the associated response
 *   variables"; Table 7.19.1), so a submitted answer, the move on's in an individual linear part,
 *   is fixed, a law over the item session and its item ref's control alone.
 * - **In turn**: an attempt is of a presented member, in any part; and in an individual linear part,
 *   where "the candidate [is restricted] to attempt each item in turn. Once the candidate moves on
 *   they are not permitted to return" (Table 5.159.4, `navigation-mode`), a member presented before
 *   a later presentation of another member has its attempt: moving on submits, and a skip is a
 *   submission of NULL responses (Table 7.19.6, `allow-skipping`). In a simultaneous part moving on
 *   submits nothing: "each item session passes between the interacting and suspended states only"
 *   (Table 5.159.5), its attempts the end's ("Submitted together").
 * - **Linear in order**: in a linear part every member before a presented member was presented, so
 *   with "Linear never back" its presentations run in member order from the first: "each item in
 *   turn" (Table 5.159.4) is every item, a skipped one presented and submitted with no response
 *   (Table 7.19.6). The members' order is the sitting's, the places its take writes
 *   (`MemberPlace`): the test's own order, but a section whose `qti-ordering` shuffles presents its
 *   members in their sitting's ranks (§5.98.1, `ShuffleRank`). It is stated as each presented
 *   member's predecessor presented, which is every member before it in turn, one probe a
 *   presentation, its predecessor where both are of one linear part: the places are one chain
 *   through every part, and a part's first member is held to the part before it by "Parts in turn"
 *   (`#ledger/part-ends.ts`) alone. Sound while a delivered test holds no qti-selection,
 *   qti-pre-condition or qti-branch-rule (pantry's `UndeliverableTest`, rule
 *   `test-undelivered-element`; a pre-condition skips an item and a branch rule jumps, §5.159.7,
 *   §5.23).
 * - **Members placed** and **Placed at its item ref**: a sitting's places are exactly its placed
 *   members, one each, each place's item ref and section its member's, held by the test's own rows'
 *   keys so no law over places reads a test's members by document. A member is owed its place once
 *   no adaptive section before it is still open in its sitting (`AdaptiveSection`; open: neither
 *   its candidate session nor its part ended, `CatSessionEnd`, `PartEnd`), so the take places the
 *   members before the test's first adaptive section, and the write that ends an adaptive section's
 *   session, or its part, places the members after it up to the next one: the sequence past an
 *   adaptive section is unknown until its engine is done with it. A pool item is placed by the
 *   write that first presents it and never otherwise (**Adaptive members are presented**; reading
 *   `cat-selected-presented`), so an item its engine staged and its candidate never saw is no
 *   member of the sitting.
 * - **Placed from the first** and **Placed in order**: a sitting's places run from 1 with no gap, and
 *   each member placed after another is after it in the test's order: by its item ref's place, but
 *   within one shuffling section by its rank, and within an adaptive section by presentation, the
 *   order its engine staged (reading `cat-sequence-index`). A sitting's places are a total order of
 *   its members (One member a place), so every step in order makes them the one order its test and
 *   ranks give, each place held by its neighbour's alone, one key probe a member (its `prior`),
 *   never by a comparison of every pair.
 * - **Shuffled members ranked** and **Ranked members only**: a sitting's ranks are exactly the owed
 *   members of its test's shuffling sections, one each, which the write that places them draws
 *   (§5.98.1: "If 'true' causes the order of the child elements to be randomized"; §5.98: "If no
 *   ordering rule is given, assume that the elements are to be ordered in the order in which they
 *   are defined").
 * - **Shown before saved**: a save is of a presented member, in any part. An item session is in its
 *   initial state "before the delivery has taken place" (§2.2.1), and the candidate sets or updates
 *   its response variables only in the interacting state, in which "The body must be presented to
 *   the candidate" (§2.3); so a save of a member never shown is no response the candidate gave, and
 *   is refused at its write, never admitted for the end to drop (the end submits only what was
 *   shown, `#ledger/sitting-queries.ts`, the close rule).
 *
 * Every relation here is derived and stores nothing; each law reads its query at commit.
 */







export * from "#ledger/test-laws.schema.ts"
