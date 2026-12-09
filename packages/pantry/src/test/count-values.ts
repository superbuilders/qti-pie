/**
 * A bounded element's count as the database derives it (`LeastCount`, `MostCount`,
 * `#pantry/qti/overlay-queries/counts.ts`), restated over the import's rows, which hold no derived
 * relation's: the count written, collapsed, where it is an `xs:nonNegativeInteger` within the
 * signed 64-bit range (reading `count-range`), else, unwritten, its XSD default (`CountDefault`).
 * A count written as no such form has none.
 */
import { regex } from "arkregex";
import type { PackageInputs } from "#pantry/import/write.ts";
import { CountDefault } from "#pantry/qti/interactions.ts";
import { collapsed } from "#pantry/test/oracle-view.ts";

/**
 * A non-negative count's collapsed form: an optional `+` and its digits, or a `-` before a zero
 * alone (`-0`, `-00`), which XML Schema 1.1 Part 2 §3.3.20 reads as 0.
 */
const countForm = regex("^(?:\\+?[0-9]+|-0+)$", "u");

/**
 * The greatest count the database reads, the signed 64-bit range's top (reading `count-range`).
 */
const greatestCount = 2n ** 63n - 1n;

/**
 * One count of one bounded element: its kind, the count's attribute, and the element's place.
 */
export interface CountAt {
  readonly kind: string;
  readonly name: string;
  readonly path: string;
  readonly start: bigint;
}

/**
 * Restate the database's derivation of one count over the import's rows.
 *
 * @param inputs - The import's rows.
 * @param at - The count.
 * @returns Its value, none where it is written as no count or unwritten with no default.
 */
export const countValueOf = (inputs: PackageInputs, at: CountAt): bigint | undefined => {
  const written = [...inputs.InteractionAttribute.values()].find(
    (row) => row.path === at.path && row.start === at.start && row.name === at.name,
  );
  if (written !== undefined) {
    const form = collapsed(written.lexical);
    const count = countForm.test(form) ? BigInt(form) : undefined;

    return count !== undefined && count <= greatestCount ? count : undefined;
  }

  return CountDefault.rows.find(({ kind, name }) => kind === at.kind && name === at.name)?.value;
};
