/**
 * The draw of a shuffling section's order (QTI 3.0.1 §5.98.1, `qti-ordering shuffle="true"`):
 * each member's rank, the HMAC-SHA256 of its item ref's identifier under its sitting's decision
 * seed, keyed as plate's digests are, so a sitting presents each section in an order of its own and
 * the same at every read of it. Test delivery's, not response processing's: the grader draws in
 * TypeScript (`@qti-pie/processing` processingSeed), and no grade reads a rank.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { anyText } from "#ledger/keys.ts";

/**
 * HMAC-SHA256 (RFC 2104) of a text message under a text key, each its UTF-8 bytes.
 */
export const keyedDigest = g.fn("keyedDigest", {
  args: { key: anyText, message: anyText },
  body: g.fn.body`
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
  calls: [],
  language: "plpgsql",
  nullInput: "called",
  returns: g.sha256,
  volatility: "immutable",
});

/**
 * A shuffling section's member's rank in its sitting's order: the keyed digest of `ordering`, the
 * test's package's name as its 64 lowercase hex digits (pantry's `nameHexOf`) and the member's item
 * ref's identifier, under the sitting's decision seed.
 */
export const orderingRank = g.fn("orderingRank", {
  args: { decision: g.uuid, identifier: anyText, package: g.sha256 },
  body: g.fn.body`
  select keyed_digest(key => decision::text, message => 'ordering' || chr(31) || encode(package, 'hex') || chr(31) || identifier)
`,
  calls: [keyedDigest],
  language: "sql",
  nullInput: "called",
  returns: g.sha256,
  volatility: "immutable",
});
