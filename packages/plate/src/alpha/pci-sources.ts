/**
 * The texts `generate-pci-modules.ts` writes into Alpha's PCI modules' sources, each between a pair
 * of marks: the reader of the module's properties (`pci-properties.ts`), which every source holds
 * between {@link propertiesMarks}, and the shared press recognizer (`pci-press.part`), which the
 * source of each module that drags holds between {@link pressMarks}. A source holding a mark twice,
 * one mark of a pair without the other after it, or no properties marks fails the run, naming it,
 * so no source loses a text the generator writes by a mark broken in an edit.
 *
 * @module
 */
import { Data } from "effect";

/**
 * The lines that open and close a text the generator writes into a module's source.
 */
export interface Marks {
  readonly close: string;
  readonly open: string;
}

/**
 * The lines that open and close the reader of the module's properties, which every source holds.
 */
export const propertiesMarks: Marks = {
  close: "  /// </properties>\n",
  open: "  /// <properties>\n",
};

/**
 * The lines that open and close the shared press recognizer, which the source of each module that
 * drags holds.
 */
export const pressMarks: Marks = {
  close: "  /// </shared press>\n",
  open: "  /// <shared press>\n",
};

/**
 * A module's source cannot be generated: it holds a mark twice, one mark of a pair without the
 * other after it, or neither mark of a pair every source holds.
 */
export class PciModuleSourceBroken extends Data.TaggedError("PciModuleSourceBroken")<{
  readonly message: string;
}> {}

/**
 * How often a text stands in a source.
 *
 * @param source The source.
 * @param text The text.
 * @returns The count.
 */
const countIn = (source: string, text: string): number => source.split(text).length - 1;

/**
 * Write a text between a source's marks, in place of whatever stood there.
 *
 * @param file The source's path, which a failure names.
 * @param source The module's typed source.
 * @param marks The marks.
 * @param text The text.
 * @param holders Whether every source holds the marks, or only some do.
 * @returns The source with the text between its marks; a source that holds neither mark, where
 *   only some do, as it is.
 * @throws {PciModuleSourceBroken} When it holds a mark more than once, one without the other after
 *   it, or neither where every source holds them.
 */
export const writtenBetween = (
  file: string,
  source: string,
  marks: Marks,
  text: string,
  holders: "every" | "some",
): string => {
  const opens = countIn(source, marks.open);
  const closes = countIn(source, marks.close);

  if (opens === 0 && closes === 0 && holders === "some") {
    return source;
  }

  const open = source.indexOf(marks.open);
  const close = source.indexOf(marks.close);

  if (opens !== 1 || closes !== 1 || close < open) {
    throw new PciModuleSourceBroken({
      message: `${file} holds ${marks.open.trim()} ${String(opens)} times and ${marks.close.trim()} ${String(closes)} times: write each once, the second after the first${holders === "every" ? ", as every module's source holds them" : ", or neither"}.`,
    });
  }

  return source.slice(0, open + marks.open.length) + text + source.slice(close);
};
