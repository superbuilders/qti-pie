import * as g from "@bjornpagen/grizzle/schema"
import type { GraderVersion } from "#ledger/registry/contract.ts"

/**
 * Any text: a closed relation's text, matched against a QTI value as the value is written.
 */
export const anyText = g.str.matching(g.regexDotAll("^.*$"));

/**
 * A SHA-256 digest as lowercase hexadecimal, a grader's prompt digest.
 */
export const sha256Hex = g.str.matching(g.regex("^[0-9a-f]{64}$"));

/**
 * The digest of a grader version's prompt: the SHA-256 of the UTF-8 text of the JSON array of its
 * instructions and its criteria, `[instructions, criteria]`, the two texts it sends, computed here
 * from them so no roster states a digest its text does not have.
 *
 * @param version - The grader version.
 * @returns The digest, as lowercase hexadecimal.
 */
export const promptDigestOf = (version: Pick<GraderVersion, "criteria" | "instructions">): string =>
  g.Sha256.toHex(
    g.Sha256.ofBytes(
      new TextEncoder().encode(JSON.stringify([version.instructions, version.criteria])),
    ),
  );

/**
 * The operand kinds a registered operand's form is written as (pantry's `OperandKind`): a literal a
 * `qti-base-value`, a `qti-multiple` or `qti-ordered` of base values, or a `qti-null` where the
 * item states none (ASI §2.11.1.4: its value "is treated as if it is of any desired base-type"); a
 * default a `qti-default`; an essay a `qti-variable`. `any` writes any expression and is no row.
 */
export const formKinds = [
  { form: "literal", kind: "baseValue" },
  { form: "literal", kind: "null" },
  { form: "literal", kind: "multiple" },
  { form: "literal", kind: "ordered" },
  { form: "default", kind: "default" },
  { form: "essay", kind: "variable" },
] as const;
