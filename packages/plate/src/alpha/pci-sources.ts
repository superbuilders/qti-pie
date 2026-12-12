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
import { regex } from "arkregex";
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
/**
 * The lines that open and close the calculator's evaluator (`#plate/alpha/calculator.ts`) in the
 * calculator module's source, which `generate-pci-modules.ts` writes between them, each `export `
 * removed and each line indented into the factory.
 */
export const evaluatorMarks: Marks = {
  close: "  /// </calculator evaluator>\n",
  open: "  /// <calculator evaluator>\n",
};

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

/**
 * Write the calculator's evaluator as the calculator module's source holds it between
 * {@link evaluatorMarks}: its module comment dropped, each top-level `export ` removed, and each
 * line indented two spaces into the factory, so the module runs the evaluator its suite tests. A
 * leaf that imports, or exports in any other form, cannot be written into a factory and is refused,
 * naming the line.
 *
 * @param file The evaluator's path, which a refusal names.
 * @param source The evaluator's source.
 * @returns Its text between the marks.
 * @throws {PciModuleSourceBroken} When it imports or exports otherwise than `export const`,
 *   `export type` or `export interface`.
 */
export const evaluatorBlockOf = (file: string, source: string): string => {
  const lines = source.split("\n");
  const end = lines.findIndex((line) => line === " */");
  const body =
    lines[0] === "/**" && lines.slice(0, end).includes(" * @module") ? lines.slice(end + 1) : lines;
  const broken = body.find(
    (line) =>
      line.startsWith("import ") ||
      line.startsWith("export {") ||
      line.startsWith("export default") ||
      (line.startsWith("export ") &&
        !line.startsWith("export const ") &&
        !line.startsWith("export type ") &&
        !line.startsWith("export interface ")),
  );

  if (broken !== undefined) {
    throw new PciModuleSourceBroken({
      message: `${file} holds "${broken}", which a module's factory cannot hold: the evaluator imports nothing and exports with export const, export type and export interface alone.`,
    });
  }

  return `${body
    .map((line) => (line.startsWith("export ") ? line.slice("export ".length) : line))
    .map((line) => (line === "" ? line : `  ${line}`))
    .join("\n")
    .replace(regex("^\n+", "u"), "")
    .trimEnd()}\n`;
};
