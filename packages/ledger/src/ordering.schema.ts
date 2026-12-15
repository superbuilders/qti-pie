import * as g from "@bjornpagen/grizzle/schema"
import { anyText, DecisionSeed } from "#ledger/keys.schema.ts"

/**
 * HMAC-SHA256 (RFC 2104) of a text message under a text key, each its UTF-8 bytes: plate's `keyedDigest`
 * (`@qti-pie/plate/digest.ts`), byte for byte, whose test pins both to RFC 4231's vectors and the ordering ranks'. Its
 * ranks are stored (ShuffleRank) and recomputed live (the CAT reads), so the primitive never changes without a
 * recompute of every stored rank: g.framedSha256 is another function, not this one restated.
 */
// PENDING(SUM-DIGEST hmacSha256, Tue 15 Dec 22:00Z): this hand body becomes grizzle's engine-stated
// `g.hmacSha256(key, message)` (RFC 2104 on PostgreSQL's sha256(), the same bytes), a hard cutover; plate's
// digest.test.ts stays green unchanged.
export const keyedDigest = g.fn(
  "keyedDigest",
  { key: anyText, message: anyText },
  g.sha256,
  g.plpgsql,
  g.immutable,
  `
declare k bytea := convert_to(key, 'UTF8'); ipad bytea := ''; opad bytea := ''; j int;
begin
  k := case when length(k) > 64 then sha256(k) else k end;
  k := k || decode(repeat('00', 64 - length(k)), 'hex');
  for j in 0 .. 63 loop
    ipad := ipad || set_byte('\\x00'::bytea, 0, get_byte(k, j) # 54);
    opad := opad || set_byte('\\x00'::bytea, 0, get_byte(k, j) # 92);
  end loop;
  return sha256(opad || sha256(ipad || convert_to(message, 'UTF8')));
end `,
);

/**
 * A shuffling section's member's rank in its sitting's order: the keyed digest of `ordering`, the
 * test's package's name as its 64 lowercase hex digits (pantry's `nameHexOf`) and the member's item
 * ref's identifier, under the sitting's decision seed.
 */
export const orderingRank = g.fn(
  "orderingRank",
  { decision: DecisionSeed, identifier: anyText, package: g.sha256 },
  g.sha256,
  g.sql,
  g.immutable,
  `
  select keyed_digest(key => decision::text, message => 'ordering' || chr(31) || encode(package, 'hex') || chr(31) || identifier)
`,
);
