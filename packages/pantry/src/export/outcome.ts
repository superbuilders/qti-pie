/**
 * What comparing one entry of an export with its source found, as data (`compareSource` of
 * `#pantry/export/compare.ts`), the one statement of it the comparison builds, the command line
 * prints (`RoundtripEntry` of `#pantry/cli/roundtrip.ts`) and `renderReport` alone puts in words.
 * The module imports Effect alone, so the command line reads the shape without loading the reader.
 */
import { Schema } from "effect";

/**
 * One line of an entry's canonical form at the line where the two forms first differ: the line's
 * text, or `Ended` where the form has no such line (an empty line is a line that holds nothing).
 */
export const CanonicalLine = Schema.Union([
  Schema.TaggedStruct("Line", { text: Schema.String }),
  Schema.TaggedStruct("Ended", {}),
]);

/**
 * How an entry of the source and the export differ, each with what locates it:
 *
 * - `missing`: the export lacks the entry;
 * - `extra`: only the export writes it;
 * - `bytes`: the bytes differ from `offset` on, and the source is no XML document, so they are its
 *   whole form;
 * - `export-not-well-formed`: the source is an XML document and the export's bytes, which differ from
 *   `offset` on, are none, a defect of the export;
 * - `canonical`: both are XML documents and their Canonical XML 1.0 forms, comments kept, differ from
 *   the form's byte `offset` on, first at its 1-based `line`, each side's line given.
 */
export const Difference = Schema.Union([
  Schema.TaggedStruct("missing", {}),
  Schema.TaggedStruct("extra", {}),
  Schema.TaggedStruct("bytes", { offset: Schema.Int }),
  Schema.TaggedStruct("export-not-well-formed", { offset: Schema.Int }),
  Schema.TaggedStruct("canonical", {
    export: CanonicalLine,
    line: Schema.Int,
    offset: Schema.Int,
    source: CanonicalLine,
  }),
]);

/**
 * A difference, {@link Difference}'s type.
 */
export type Difference = typeof Difference.Type;

/**
 * What comparing one path found: `byte-identical`, the bytes the export wrote back exactly;
 * `canonical-equal`, an XML entry whose bytes differ and whose canonical forms agree, the same
 * document (an export writes each element's namespace declarations and attributes in Canonical
 * XML's order); or `differs`, with the {@link Difference}.
 */
export const Outcome = Schema.Union([
  Schema.Struct({ kind: Schema.Literal("canonical-equal") }),
  Schema.Struct({ kind: Schema.Literal("byte-identical") }),
  Schema.Struct({ difference: Difference, kind: Schema.Literal("differs") }),
]);

/**
 * An outcome, {@link Outcome}'s type.
 */
export type Outcome = typeof Outcome.Type;
