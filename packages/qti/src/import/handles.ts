/**
 * A value read as a handle of a closed list: what the extractor writes into a closed column, from a
 * value the grammar admitted, whose domain is the list's.
 *
 * @module
 */
import { Option } from "effect";

/**
 * Each closed list's handles by their place in it, built on the list's first read: the lists are
 * module constants, and the extractor reads a value of one for each fact it writes.
 */
const handlePlaces = new WeakMap<readonly string[], ReadonlyMap<string, number>>();

/**
 * Read a value as one of a closed list's handles.
 *
 * @param handles - The handles.
 * @param value - The value.
 * @returns The handle the value spells, none where the list holds none.
 */
export const handleOf = <H extends string>(
  handles: readonly H[],
  value: string,
): Option.Option<H> => {
  let places = handlePlaces.get(handles);
  if (places === undefined) {
    places = new Map(handles.map((handle, at) => [handle, at] as const).toReversed());
    handlePlaces.set(handles, places);
  }

  const at = places.get(value);

  return at === undefined ? Option.none() : Option.fromUndefinedOr(handles[at]);
};
