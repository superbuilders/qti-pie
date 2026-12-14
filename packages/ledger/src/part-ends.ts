/**
 * A sitting's test parts in turn, in the delivery level: what each part's end (`PartEnd`,
 * `#ledger/sittings.ts`) means for its sitting and its members, each read from QTI 3.0.1's
 * information model (`info301.txt`), its normative clauses:
 *
 * - **One sequence** (§5.98, Ordering, the XSD's `OrderingDType` annotation): "The sequence starts
 *   with the first item of the first section of the first test part and continues through to the
 *   last item of the last section of the last test part. This sequence is constant throughout the
 *   test." A delivered test holds no pre-condition and no branch rule (`#ledger/delivery.ts`
 *   undeliveredKinds; §5.159.7), so its parts are taken in document order: **Parts in turn**, a
 *   presentation of a member of a part has the end of the part before it, and **Ends in turn**, a
 *   part's end has the end of the part before it. A forced end writes every remaining part's end,
 *   in order, at its one instant, so the law is a containment, never a strict order of instants.
 * - **The sitting's end** (`SittingEnd`): the end of its test's last part, derived, never stored. A
 *   test of one part has one end, its sitting's. Its outcomes turn final only after it (**Final
 *   after the end**), and its test's outcome processing runs only after it (**Run after the end**):
 *   run after every submission (§5.102), it resets the test's outcomes to their defaults each time,
 *   so while a delivered test holds no test feedback, pre-condition or branch rule that reads them
 *   mid-test, its one run at the sitting's end leaves the same values.
 * - **An ended part is closed** (§5.79, ItemBody: in the closed or review state "the interactions
 *   must be disabled so as to prevent the candidate from setting or updating the values of the
 *   associated response variables"; §7.19.3, allow-review false: "the candidate can not review the
 *   qti-item-body or their responses once they have submitted their last attempt"): **Ended part
 *   never presented**, every presentation of a member of a part (its item session entering the
 *   interacting state) before the part's end, and **Ended part never saved**, every response
 *   snapshot of a member of a part at or before it, the close's own attempt stamped with it. A
 *   review is no presentation: it shows the closed session read-only, and allow-review false
 *   withholds it (`#ledger/served-item.ts` reviewShowsOf).
 * - **Each member's part's end** ({@link endedMembersOf}): an item session of a member whose part has
 *   ended, which takes no attempt and no save after it (`#ledger/session-control.ts`
 *   ItemSessionOpen).
 *
 * Each law is one or two key probes a write: a member's part by `(package, path, document)`, then a
 * part's end by `(child, stage, part)`, and the part before it by `(package, path, part)`.
 */










export * from "#ledger/part-ends.schema.ts"
