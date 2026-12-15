/**
 * The category of an attempt's credit, the owner's rule's (proposal 2026-11-18-grading-in-sql,
 * Decision 3): `none` where SCORE is at or below 0, `full` where it is at or above its maximum,
 * `partial` between. Ordered, since readers compare categories, `full` above `partial` above
 * `none`. A grade's credit (`@qti-pie/processing` credit) is written once as `AttemptCredit`'s
 * kind (`#ledger/grading/params.ts`), and the ledger (`#ledger.ts`) lists the roster: grizzle
 * numbers its handles from 0 in this order and never renumbers them.
 */
import * as gSchema from "@bjornpagen/grizzle/schema";

export const CreditKind = gSchema.enumeration("CreditKind", ["none", "partial", "full"]);
