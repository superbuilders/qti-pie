/**
 * The ledger's scalar types: QTI's float ({@link QtiFloat}), and the one cell every value of the
 * ledger is held in ({@link QtiValue}), typed by pantry's `BaseType` roster, its integers exact at
 * any size (grizzle's `exactInteger`).
 */
import * as g from "@bjornpagen/grizzle";
import { BaseType } from "@qti-pie/pantry/qti/rosters.ts";
import { someText } from "#ledger/keys.ts";

/**
 * QTI's float and duration, an IEEE double as plate holds one: NaN, the infinities and `-0` as
 * themselves. Inside a {@link QtiValue} a double compares by its identity, the cell's one equality:
 * `-0` and `0` two values, every NaN one.
 */
export const QtiFloat = g.float8;

/**
 * One single of a QTI value (QTI 3.0.1 information model §8.14, BaseTypeEnum): grizzle's typed sum
 * over pantry's `BaseType` roster, one arm per base type, each arm the value's columns as
 * PostgreSQL compares them, so a value's base type is its tag and no relation or heading is ever
 * one base type's. `identifier`, `string` and `uri` are one text; `boolean` a boolean; `integer` an
 * integer of any size (grizzle's `exactInteger`: plate holds every integer as a `bigint` at any
 * size, its reading `integer-unbounded`, QTI 3.0 stating no range for the integer base type, and no
 * key holds a cell's field); `float` and `duration` (its seconds) a double ({@link QtiFloat});
 * `point` its two integers `x` and `y`, each of any size; `pair` its two identifiers in code-point
 * order, `least` and `greatest`, so the two orders of one pair are one value (the arm's check,
 * "Least first"); and `directedPair` its `source` and `target`; and `file` the SHA-256 `digest` of
 * its octets (32 bytes, grizzle's `sha256`), its `contentType` and its `name`, all three required
 * (reading `file-value-reference`): the octets are the host's, stored under their digest, and never
 * the ledger's, and the cell's equality, all three agreeing, is processing's sameness of two files,
 * so a multiple holds one octet string under two names as two values.
 *
 * Each text field is of one character or more (`someText`): an identifier's, a URI's and a
 * string's, a pair's and a directed pair's two identifiers, and a file's content type and name, so
 * the column judges what the ledger's reader assumes of every text it reads back
 * (`#ledger/value-cells.ts` textOf), and no cell is stored that it cannot read. None has a byte
 * bound for a key's sake: QTI bounds no identifier, string or URI (SPEC-AUDIT SV-LEDGER-01: QTI
 * sets no length on a value, and delivery "must be able to collect and store the responses",
 * conformance §2.2), and no key holds a cell's field, a multiple's member being keyed by its image.
 * The cell has one equality, its identity, which its digest (`QtiValue.digest`, a SHA-256 of its
 * tag and its fields' images, every float by its IEEE 754 bits with every NaN one) keys: a multiple
 * holds `-0` and `0` as two values, as plate's does, and a string of any length by 32 bytes.
 *
 * A host value is its tag and its arm's fields: `{ tag: "integer", value: 3n }`.
 */
export const QtiValue = g.variant(
  "QtiValue",
  BaseType,
  {
    boolean: { value: g.bool },
    directedPair: { source: someText, target: someText },
    duration: { value: QtiFloat },
    file: { contentType: someText, digest: g.sha256, name: someText },
    float: { value: QtiFloat },
    identifier: { value: someText },
    integer: { value: g.exactInteger },
    pair: { greatest: someText, least: someText },
    point: { x: g.exactInteger, y: g.exactInteger },
    string: { value: someText },
    uri: { value: someText },
  },
  {
    /**
     * A pair's two identifiers in code-point order, `least` first, so the two orders of one pair
     * are one value (§8.14, BaseTypeEnum: "pair - The association is undirected so (A,B) and (B,A)
     * are equivalent"), judged by the cell's own CHECK wherever a cell stands.
     */
    pair: (a) => g.Logic.le(a.least, a.greatest),
  },
);

/**
 * One single as the ledger holds it on the host, a {@link QtiValue}'s value: its tag, the base type,
 * and its arm's fields (`{ tag: "pair", greatest: "B", least: "A" }`).
 */
export type QtiSingle = g.VariantValueOf<typeof QtiValue.arms>;
