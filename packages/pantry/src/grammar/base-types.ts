/**
 * QTI's base types as the grammar codes them: the `BaseType` roster's handles and the reading of a
 * `base-type`'s lexical form, which the attribute grammar (`#pantry/grammar/attributes.ts`), the
 * composition and the importer all read. It reads no vocabulary, so the importer loads no
 * generator to read a base type.
 *
 * @module
 */
import { Array as Arr } from "effect";
import type { Option } from "effect";
import type { ValueBase } from "#pantry/grammar/expression.ts";

/**
 * The `BaseType` roster in code order: the code space of every base-type field, `BindingFit`'s and
 * `MappableBaseType`'s among them. Its members are the XSD's `BaseTypeDType` enumeration
 * (`attributes.test.ts` reads them from the leaf); its order is the roster's own, append-only.
 */
export const baseTypes = [
  "boolean",
  "integer",
  "float",
  "string",
  "identifier",
  "uri",
  "duration",
  "point",
  "pair",
  "directedPair",
  "file",
] as const satisfies Arr.NonEmptyReadonlyArray<ValueBase>;

/**
 * A `BaseType` handle: one of {@link baseTypes}.
 */
export type BaseTypeHandle = (typeof baseTypes)[number];

/**
 * The code a `base-type`'s form spells, each form the code it spells: {@link baseTypes}, the XSD's
 * `BaseTypeDType` enumeration. It restricts `xs:string`, whose whitespace is preserved, so a form
 * is compared as written: a padded one spells none, which its value domain refuses. It is the one
 * reading of a base type, the importer's and the law oracle's, so a declaration whose `base-type`
 * is written and spells none has no row and no law reads a type of it (the orchestrator's ruling of
 * 2026-11-06: one cause is refused under one rule; lane NIL's audit, B11).
 *
 * @param lexical - The lexical form.
 * @returns The handle it spells, none where it spells none.
 */
export const baseTypeSpelled = (lexical: string): Option.Option<BaseTypeHandle> =>
  Arr.findFirst(baseTypes, (code) => code === lexical);
