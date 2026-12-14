import * as g from "@bjornpagen/grizzle/schema"

export const CreditKind = g.enumeration("CreditKind", ["none", "partial", "full"]);
