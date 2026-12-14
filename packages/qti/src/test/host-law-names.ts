/**
 * The catalog names of the laws a host judgment lists (`#qti/test/host-judge.ts` `judge`), so
 * a test that holds the schema's laws over the import's rows to the law oracle compares the two by
 * law name, as the oracle's breaches name them.
 */
import type * as g from "@bjornpagen/grizzle/schema";
import { Option } from "effect";
import { lawNameOf } from "#qti/import/refusal.ts";

/**
 * Name the laws a host judgment lists, each once, in the order the judgment lists them. A law the
 * catalog does not name is left out.
 *
 * @param laws - The judgment's broken or skipped laws.
 * @returns Their catalog names.
 */
export const lawNamesOf = (laws: readonly { readonly law: g.Law }[]): ReadonlySet<string> =>
  new Set(laws.flatMap(({ law }) => Option.toArray(lawNameOf(law))));
