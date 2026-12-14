/**
 * The laws a TypeScript grade's write is held to (G5 §3): the database cannot see that the pure
 * evaluator ran, so each law states what the grade assumed of the state it read and refuses the
 * write where the state moved (Bjorn's ruling: submit atomicity is HARD, read → pure grade → one
 * write).
 *
 * - **Graded its latest save** (L1): the save an attempt submitted (`SubmittedSave`) is its item
 *   session's latest. A save that committed between the grade's read and its write is later, so the
 *   write is refused, and the shell reads and grades again; no save can follow the end, which
 *   "Inside a candidate session" holds, so a second refusal is a bug.
 * - **Graded with its attempt** (L2): every attempt is processed or waits on a recorded operator's
 *   demand, in the write that records it (an answer's, a skip's, a sitting's end), so a grade that
 *   missed a member cannot leave its attempt ungraded: its write is refused instead.
 * - **Graded on its predecessor** (L4): an attempt's grade followed its item session's latest
 *   processed attempt when it was graded: no processed attempt lies between the one it followed
 *   (`GradedOn`) and it, and none precedes an attempt graded on none (`GradedFirst`). Two answers
 *   graded on one predecessor are one too many, so the second's write is refused, answered as stale
 *   (`#ledger/grading/shell.ts` Stale), and its caller sends it again.
 * - **Saved with its admission**: every save names the attempt its admission read its session at
 *   (`SavedOn`) or none (`SavedFirst`), so no save is stored that `#ledger/grading/save.ts` did not
 *   admit.
 * - **Saved on its session's latest attempt**: no attempt of its item session lies between the one a
 *   save's admission read (`SavedOn`) and the save, and none precedes a save admitted on none
 *   (`SavedFirst`): an answer that committed between the save's read and its write moved the values
 *   in force, so the save is refused, answered as stale, and its caller sends it again.
 * - **One pending attempt a session**: an item session holds at most one attempt waiting on a demand,
 *   so an answer to a session whose attempt pends is refused: no grade follows a pending
 *   predecessor.
 *
 * @module
 */






export * from "#ledger/graded-laws.schema.ts"
