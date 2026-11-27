/**
 * The ledger's scalar types a writer brands its values with: what the QTI app writes into the
 * ledger's typed columns, each a named contract the app mints through this module alone, and the
 * one cell every value of the ledger is held in ({@link QtiValue}), typed by pantry's `BaseType`
 * roster.
 */
import { contract, exactInteger, mintOf, pg, variant } from "@bjornpagen/grizzle";
import type { VariantValueOf } from "@bjornpagen/grizzle";
import { BaseType, Chars } from "@qti-pie/pantry/grammar/install.ts";
import { someText } from "#ledger/keys.ts";
import { named } from "#ledger/laws.ts";

/**
 * QTI's integer's precision where the SQL grader reads or writes one: its every integer value is a
 * `numeric(825, 0)` (`machine/machine-types.sql`, the `single`'s `n` and `m`), so the machine's
 * headings and the walk's integers hold exactly the integers the grader computes, one width for
 * both. A cell's integer is no such value: {@link QtiValue} holds any integer exactly.
 *
 * @limitKind derived
 * @owner the QTI ledger
 * @unit decimal digits
 * @scope every integer the SQL grader reads or writes
 * @derivation the SQL grader's integer, `numeric(825, 0)` in `machine/machine-types.sql`
 * @constraint QTI's integer is unbounded and plate bounds the integers it computes at 1,000,000 bits; a wider integer
 *   than the grader's, about 2,740 bits, is refused where the ledger is written, a stated limit of this representation
 */
export const integerDigits = 825;

/**
 * QTI's integer, exact, as the SQL grader computes one: an integral numeric of
 * {@link integerDigits} digits, never a 64-bit integer that would refuse one plate computed past
 * 2^63. At scale 0 grizzle holds the column to no NaN and gives it as a `bigint`, so a value read
 * is plate's integer as it is.
 */
export const qtiIntegerKey = Symbol("QtiInteger");

export const QtiInteger = named(
  "QTI integer",
  contract<typeof qtiIntegerKey>()("QtiInteger", pg.numeric(integerDigits, 0)),
);

/**
 * A QTI integer as the ledger writes one: the evaluator's exact integer.
 */
export const toQtiInteger = mintOf(qtiIntegerKey);

/**
 * QTI's float and duration, an IEEE double as plate holds one: NaN, the infinities and `-0` as
 * themselves. Inside a {@link QtiValue} a double compares by its identity, the cell's one equality:
 * `-0` and `0` two values, every NaN one.
 */
export const QtiFloat = pg["double precision"];

/**
 * One single of a QTI value (QTI 3.0.1 information model §8.14, BaseTypeEnum): grizzle's typed sum
 * over pantry's `BaseType` roster but `file`, one arm per base type its arms name, each arm the
 * value's columns as PostgreSQL compares them, so a value's base type is its tag and no relation or
 * heading is ever one base type's. `identifier`, `string` and `uri` are one text; `boolean` a
 * boolean; `integer` an integer of any size (grizzle's `exactInteger`: plate holds every integer as
 * a `bigint` at any size, its reading 45, QTI 3.0 stating no range for the integer base type, and
 * no key holds a cell's field); `float` and `duration` (its seconds) a double ({@link QtiFloat});
 * `point` its two integers `x` and `y`, each of any size; `pair` its two identifiers in code-point
 * order, `least` and `greatest`, so the two orders of one pair are one value (the arm's check,
 * "Least first"); and `directedPair` its `source` and `target`. No arm is a file's: the only
 * frontend posts no file, so no value the ledger records is one, and a file-typed variable is NULL,
 * no row, by construction.
 *
 * Each text field keeps the domain its value's old column stated: an identifier's, a URI's and a
 * string's of one character or more, a pair's and a directed pair's identifiers runs of XML
 * characters (pantry's `Chars`). None has a byte bound for a key's sake: QTI bounds no identifier,
 * string or URI (SPEC-AUDIT SV-LEDGER-01: QTI sets no length on a value, and delivery "must be able
 * to collect and store the responses", conformance §2.2), and no key holds a cell's field, a
 * multiple's member being keyed by its image. The cell has one equality,
 * its identity, which its digest (`QtiValue.digest`, a SHA-256 of its tag and its fields' images,
 * every float by its IEEE 754 bits with every NaN one) keys: a multiple holds `-0` and `0` as two
 * values, as plate's does, and a string of any length by 32 bytes.
 *
 * A host value is its tag and its arm's fields: `{ tag: "integer", value: 3n }`.
 */
export const QtiValue = variant(
  "QtiValue",
  BaseType,
  {
    boolean: { value: pg.boolean },
    directedPair: { source: Chars, target: Chars },
    duration: { value: QtiFloat },
    float: { value: QtiFloat },
    identifier: { value: someText },
    integer: { value: exactInteger },
    pair: { greatest: Chars, least: Chars },
    point: { x: exactInteger, y: exactInteger },
    string: { value: someText },
    uri: { value: someText },
  },
  {
    /**
     * A pair's two identifiers in code-point order, `least` first, so the two orders of one pair
     * are one value (§8.14, BaseTypeEnum: "pair - The association is undirected so (A,B) and (B,A)
     * are equivalent"), judged by the cell's own CHECK wherever a cell stands.
     */
    pair: (a) => a.le(a.least, a.greatest),
  },
);

/**
 * One single as the ledger holds it on the host, a {@link QtiValue}'s value: its tag, the base type,
 * and its arm's fields (`{ tag: "pair", greatest: "B", least: "A" }`).
 */
export type QtiSingle = VariantValueOf<typeof QtiValue.arms>;
