/**
 * The draw of a shuffling section's order (QTI 3.0.1 §5.98.1, `qti-ordering shuffle="true"`):
 * each member's rank, the HMAC-SHA256 of its item ref's identifier under its sitting's decision
 * seed, keyed as plate's digests are, so a sitting presents each section in an order of its own and
 * the same at every read of it. Test delivery's, not response processing's: the grader draws in
 * TypeScript (`@qti-pie/processing` processingSeed), and no grade reads a rank.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";

/** A text term of any variables, as a digest's key and fields are. */
type TextTerm<V extends string> = gSchema.Expr<gSchema.Text, V> | string

/**
 * HMAC-SHA-256 (RFC 2104) of fields under a key: grizzle's `g.hmacSha256` keyed by the key's UTF-8 bytes over the
 * fields' UTF-8 bytes joined by U+001F, plate's `keyedDigest` (`@qti-pie/plate/digest.ts`) byte for byte, whose test
 * pins both to RFC 4231's vectors and the ordering ranks'. Its ranks are stored (ShuffleRank) and recomputed live (the
 * CAT reads), so the primitive never changes without a recompute of every stored rank.
 *
 * @param key - The key.
 * @param fields - The message's fields, each free of U+001F but at most one.
 * @returns The 32-byte digest.
 */
export const keyedDigest = <V1 extends string, V2 extends string>(
  key: TextTerm<V1>,
  fields: readonly [TextTerm<V2>, ...Array<TextTerm<V2>>],
): gSchema.Expr<gSchema.Bytea, V1 | V2> => {
  const [first, ...rest] = fields
  const message = rest.reduce<TextTerm<V2>>((joined, field) => gSchema.concat(gSchema.concat(joined, "\u001F"), field), first)

  return gSchema.hmacSha256(key, message)
}

/**
 * A digest's bytes as their 64 lowercase hex digits, PostgreSQL's `encode(bytes, 'hex')`: the bytes' text is `\x`
 * then those digits (bytea's hex output), and no hex digit is `\` or `x`, so deleting both leaves exactly the digits.
 * The bytes' text depends on the session's `bytea_output`, which grizzle does not pin, so this is interim.
 *
 * @param digest - The digest.
 * @returns Its hex digits.
 *
 * PENDING(SUM-DIGEST g.hex, Tue 15 Dec 12:00Z): grizzle's `g.hex(bytes)`, encode(bytes, 'hex') whatever the session,
 * replaces the translate, a hard cutover; SUM-DIGEST's PG19 assertion (orderingRank = createHmac) holds it.
 */
const hexOf = <V extends string>(digest: gSchema.Expr<gSchema.Prim<"sha256">, V>): gSchema.Expr<gSchema.Text, V> =>
  gSchema.translate(gSchema.cast(gSchema.str.any, digest), "\\x", "")

/**
 * A shuffling section's member's rank in its sitting's order: the keyed digest of `ordering`, the test's package's
 * name as its 64 lowercase hex digits (pantry's `nameHexOf`) and the member's item ref's identifier, under the
 * sitting's decision seed (its text, the uuid's canonical form).
 *
 * @param of - The sitting's decision seed, the item ref's identifier and the test's package.
 * @returns The rank.
 */
export const orderingRank = <V1 extends string, V2 extends string, V3 extends string>(of: {
  readonly decision: gSchema.Expr<gSchema.Scalar, V1>
  readonly identifier: gSchema.Expr<gSchema.Text, V2>
  readonly package: gSchema.Expr<gSchema.Prim<"sha256">, V3>
}): gSchema.Expr<gSchema.Prim<"sha256">, V1 | V2 | V3> =>
  gSchema.cast(
    gSchema.sha256,
    keyedDigest<V1, V2 | V3>(gSchema.cast(gSchema.str.any, of.decision), ["ordering", hexOf(of.package), of.identifier]),
  )
