/**
 * Holds a generated `src/grading.ts` to the machine's SQL: each `fn.body` template, cooked as
 * ECMAScript cooks a template (its template value, ECMA-262 §13.2.8.6: every escape sequence read,
 * each placeholder read as its row type's SQL name), is that function's SQL body byte for byte, and
 * every SQL function has one. The oracle is the language's reading of the template, not the
 * generator's escaping.
 */
import { regex } from "arkregex";

/**
 * A PascalCase row type's SQL name.
 *
 * @param pascal The name.
 * @returns Its snake_case spelling.
 */
const snake = (pascal: string): string =>
  pascal.replaceAll(/(?<!^)(?<upper>[A-Z])/gu, "_$<upper>").toLowerCase();

/**
 * A camelCase function's SQL name.
 *
 * @param camel The name.
 * @returns Its snake_case spelling.
 */
const camelToSnake = (camel: string): string =>
  camel.replaceAll(/(?<upper>[A-Z])/gu, "_$<upper>").toLowerCase();

/**
 * The single-character escapes of a template, ECMA-262's SingleEscapeCharacter.
 */
const single = new Map([
  ['"', '"'],
  ["'", "'"],
  ["\\", "\\"],
  ["b", "\b"],
  ["f", "\f"],
  ["n", "\n"],
  ["r", "\r"],
  ["t", "\t"],
  ["v", "\v"],
]);

/**
 * The end of a substitution that opens at `at` (its `${`), past the brace that closes it: an
 * expression's own braces, and the text of its double-quoted strings, read through.
 *
 * @param source The template's source.
 * @param at The index of the substitution's `$`.
 * @returns The index just past its closing `}`.
 */
const substitutionEnd = (source: string, at: number): number => {
  let depth = 0;
  let quoted = false;
  for (let i = at + 1; i < source.length; i += 1) {
    const c = source.charAt(i);
    if (quoted) {
      quoted = c !== '"';
    } else if (c === '"') {
      quoted = true;
    } else if (c === "{") {
      depth += 1;
    } else if (c === "}") {
      depth -= 1;
      if (depth === 0) {
        return i + 1;
      }
    }
  }

  return source.length;
};

/**
 * A row type's substitution, `${Name}`, its name a word.
 */
const rowTypeSubstitution = regex("^\\$\\{(?<name>\\w+)\\}$", "u");

/**
 * A substitution's cooked text: a row type's `${Name}` its SQL name, any other its own text.
 *
 * @param text The substitution, `${` to its closing `}`.
 * @returns Its text in the cooked template.
 */
const substituted = (text: string): string => {
  const name = rowTypeSubstitution.exec(text)?.groups.name;

  return name === undefined ? text : snake(name);
};

/**
 * A template's cooked text, from its source between the backticks: each escape sequence read (a
 * line continuation none, `\0`, `\x`, `\u` and `\u{}` their code points, a single escape its
 * character, any other character itself), each substitution `${Name}` its row type's SQL name, and
 * each other substitution, a spelling of the cell (`${QtiValue.of(…)}`), its own text, as the SQL
 * states it.
 *
 * @param source The template's source.
 * @returns Its text.
 */
const cooked = (source: string): string => {
  let out = "";
  let i = 0;
  while (i < source.length) {
    const c = source.charAt(i);
    if (c === "$" && source.charAt(i + 1) === "{") {
      const end = substitutionEnd(source, i);
      out += substituted(source.slice(i, end));
      i = end;
    } else if (c === "\\") {
      const e = source.charAt(i + 1);
      if (e === "\r" && source.charAt(i + 2) === "\n") {
        i += 3;
      } else if (e === "\n" || e === "\r" || e === "\u2028" || e === "\u2029") {
        i += 2;
      } else if (e === "0") {
        out += "\0";
        i += 2;
      } else if (e === "x") {
        out += String.fromCodePoint(Number.parseInt(source.slice(i + 2, i + 4), 16));
        i += 4;
      } else if (e === "u" && source.charAt(i + 2) === "{") {
        const end = source.indexOf("}", i);
        out += String.fromCodePoint(Number.parseInt(source.slice(i + 3, end), 16));
        i = end + 1;
      } else if (e === "u") {
        out += String.fromCodePoint(Number.parseInt(source.slice(i + 2, i + 6), 16));
        i += 6;
      } else {
        out += single.get(e) ?? e;
        i += 2;
      }
    } else if (c === "\r") {
      // A template reads a CR or a CR LF in its source as an LF (ECMA-262 §13.2.8.6).
      out += "\n";
      i += source.charAt(i + 1) === "\n" ? 2 : 1;
    } else {
      out += c;
      i += 1;
    }
  }

  return out;
};

/**
 * The functions whose generated body is not their SQL body, and those the module or the SQL lacks.
 *
 * @param module The formatted module's text.
 * @param bodies Each SQL function's body, by its name.
 * @returns Their names.
 */
export const uncookedBodies = (module: string, bodies: ReadonlyMap<string, string>): string[] => {
  const generated = new Map(
    [
      ...module.matchAll(
        /export const (?<name>\w+) = fn\(\s*"\w+",\s*\{[\s\S]*?\n\s*body: fn\.body`(?<source>(?:[^`\\]|\\[\s\S])*)`/gu,
      ),
    ].map(
      (m) => [camelToSnake(m.groups?.["name"] ?? ""), cooked(m.groups?.["source"] ?? "")] as const,
    ),
  );

  return [...new Set([...bodies.keys(), ...generated.keys()])].filter(
    (name) => generated.get(name) !== bodies.get(name),
  );
};
