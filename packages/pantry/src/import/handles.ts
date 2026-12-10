/**
 * A value read as a handle of a closed list: what the extractor writes into a closed column, from a
 * value the grammar admitted, whose domain is the list's.
 *
 * @module
 */
import { Option } from "effect";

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
): Option.Option<H> => Option.fromUndefinedOr(handles.find((handle) => handle === value));
