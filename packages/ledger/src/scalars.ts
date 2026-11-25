/**
 * The ledger's scalar types a writer brands its values with: what the QTI app writes into the
 * ledger's typed columns, each a named contract the app mints through this module alone, and the
 * one cell every value of the ledger is held in ({@link QtiValue}), typed by pantry's `BaseType`
 * roster.
 */
import { contract, pg, sha256, str, variant } from "@bjornpagen/grizzle";
import type { VariantValueOf } from "@bjornpagen/grizzle";
import { BaseType, Chars } from "@qti-pie/pantry/grammar/install.ts";
import { nameMaxBytes } from "@qti-pie/pantry/qti/limits.ts";
import { mediaTypeBytes } from "@qti-pie/pantry/qti/media.ts";
import { anyText, someText } from "#ledger/keys.ts";
import { named } from "#ledger/laws.ts";

/**
 * QTI's integer's precision in the ledger: the SQL grader's, whose every integer value is a
 * `numeric(825, 0)` (`machine/machine-types.sql`, the `single`'s `n` and `m`), so the ledger holds
 * exactly the integers the grader reads and writes, one width for both. A key holds a numeric only
 * at a declared precision, and a multiple of integers or of points keys its values; the widest such
 * key, a snapshot's multiple of points (`child, package, path, n, at, variable, x, y`), holds two
 * coordinates of up to 993 digits beside its texts' bounds, so this width fits every key.
 *
 * @limitKind derived
 * @owner the QTI ledger
 * @unit decimal digits
 * @scope every integer value and point coordinate the ledger holds
 * @derivation the SQL grader's integer, `numeric(825, 0)` in `machine/machine-types.sql`
 * @constraint QTI's integer is unbounded and plate bounds the integers it computes at 1,000,000 bits; a wider integer
 *   than the grader's, about 2,740 bits, is refused where the ledger is written, a stated limit of this representation
 */
export const integerDigits = 825;

/**
 * QTI's integer, exact: plate holds every integer as a `bigint` at any size (its reading
 * `integer-unbounded`: QTI 3.0 states no range for the integer base type), so the ledger holds one
 * as an integral numeric of {@link integerDigits} digits, never a 64-bit integer that would refuse
 * one plate computed past 2^63. At scale 0 grizzle holds the column to no NaN and gives it as a
 * `bigint`, so a value read is plate's integer as it is. One precision for every integer and point
 * coordinate, so the app mints one type.
 */
export const QtiInteger = named(
  "QTI integer",
  contract("QtiInteger", pg.numeric(integerDigits, 0)),
);

/**
 * QTI's float and duration, an IEEE double as plate holds one: NaN, the infinities and `-0` as
 * themselves. Inside a {@link QtiValue} a double compares by its identity, the cell's one equality:
 * `-0` and `0` two values, every NaN one.
 */
export const QtiFloat = pg["double precision"];

/**
 * A file value's name, of one character or more, since an empty name names no file (plate's
 * `parseLexical`): a file name, which a file system bounds at NAME_MAX (pantry's `nameMaxBytes`).
 */
const FileName = named("File value bound", str.bytes(nameMaxBytes, someText));

/**
 * A file value's MIME type as its sender states it, empty where none was reported: RFC 6838's type
 * and subtype of at most 127 characters each about a "/" (pantry's `mediaTypeBytes`). It takes the
 * bound alone, never a media type's pattern: a candidate's upload states its type as the browser
 * sends it, and an answer is never refused for its spelling.
 */
const FileType = named("File value bound", str.bytes(mediaTypeBytes, anyText));

/**
 * One single of a QTI value (QTI 3.0.1 information model §8.14, BaseTypeEnum): grizzle's typed sum
 * over pantry's `BaseType` roster, one arm per base type, each arm the value's columns as
 * PostgreSQL compares them, so a value's base type is its tag and no relation or heading is ever
 * one base type's. `identifier`, `string` and `uri` are one text; `boolean` a boolean; `integer` an
 * exact integral numeric ({@link QtiInteger}); `float` and `duration` (its seconds) a double
 * ({@link QtiFloat}); `point` its two integers `x` and `y`; `pair` its two identifiers in
 * code-point order, `least` and `greatest`, so the two orders of one pair are one value (the arm's
 * check, "Least first");
 * `directedPair` its `source` and `target`; and `file` QTI's file value, "a binary stream of data,
 * with associated MIME type and file name": the SHA-256 of its bytes as its `digest`, 32 raw bytes
 * (grizzle's `sha256`), its MIME `type`, empty where none was reported, and its `name`. A file's
 * size is its bytes', which the digest names, so no value states it, and a file is recorded only
 * with its digest: plate's form posts no file, so the app records none, and a file value at its
 * boundary is a defect, never a name with an invented digest.
 *
 * Each text field keeps the domain its value's old column stated: an identifier's, a URI's and a
 * string's of one character or more, a pair's and a directed pair's identifiers runs of XML
 * characters (pantry's `Chars`), and a file's name and type within the bounds their own standards
 * set (NAME_MAX, RFC 6838). None has a byte bound for a key's sake: QTI bounds no identifier,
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
    file: { digest: sha256, name: FileName, type: FileType },
    float: { value: QtiFloat },
    identifier: { value: someText },
    integer: { value: QtiInteger },
    pair: { greatest: Chars, least: Chars },
    point: { x: QtiInteger, y: QtiInteger },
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
