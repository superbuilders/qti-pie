import * as gSchema from "@bjornpagen/grizzle/schema";

export const CreditKind = gSchema.enumeration("CreditKind", ["none", "partial", "full"]);
