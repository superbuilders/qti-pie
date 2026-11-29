/**
 * Generate Alpha's PCI modules: each module file, `pci-modules/<id>.js`, its typed source
 * `pci-modules/<id>.ts` with the types stripped by the machine's Node (`stripTypeScriptTypes`,
 * strip mode), as `#plate/alpha/pci-modules.ts` says why; and `pci-module-pins.generated.ts`, each
 * file's SHA-256 as Subresource Integrity writes it, which `#plate/alpha/pci-modules.test.ts` holds
 * every file to. Both are generated, so a car that changes a module never edits a pin by hand, and
 * two cars that change different modules regenerate the table rather than conflict on it.
 *
 * A module file is a leaf that loads nothing, so the one press recognizer of the modules that drag
 * is written once, in `pci-modules/shared/press.part`, a fragment of a factory's body that is no
 * module, so only a module that carries it is checked and formatted with it, and copied into each
 * module source that holds its markers before the source is stripped: its lines replace the lines
 * between the markers in the module's. So every module that drags carries the one recognizer, byte
 * for byte, and its file still equals its source with the types stripped, under its pin. A source
 * whose markers are not one pair, in order, refuses the run, which writes nothing.
 *
 * Run from plate's directory: `pnpm run generate:alpha-pci-modules`.
 *
 * @module
 */
import { regex } from "arkregex";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";

/**
 * The line that opens the shared press recognizer in each module that drags, two spaces deep, a
 * factory's body.
 */
const opening = "  // <shared press>\n";

/**
 * The line that closes the shared press recognizer.
 */
const closing = "  // </shared press>\n";

/**
 * A module source with the shared press recognizer between its markers.
 *
 * @param source The source's text.
 * @param press The shared press recognizer.
 * @returns The source with the recognizer between its one pair of markers in place of what stood
 *   there, or as written when it holds no marker; `undefined` when its markers are not one opening
 *   followed by one closing.
 */
const filledOf = (source: string, press: string): string | undefined => {
  const [before, rest, ...moreOpened] = source.split(opening);
  const [, after, ...moreClosed] = rest?.split(closing) ?? [];

  if (rest === undefined) {
    return source.includes(closing) ? undefined : source;
  }

  return before === undefined ||
    after === undefined ||
    moreOpened.length > 0 ||
    moreClosed.length > 0 ||
    before.includes(closing)
    ? undefined
    : `${before}${opening}${press}${closing}${after}`;
};

/**
 * Each module source, by its path in `alpha/`: the entries of `alpha/` in `pci-modules/` that are
 * TypeScript, so a folder that holds no module yet generates nothing, and `shared/` is no module.
 */
const sources = readdirSync(import.meta.dirname, { recursive: true })
  .map(String)
  .filter((entry) => path.dirname(entry) === "pci-modules" && path.extname(entry) === ".ts")
  .toSorted();

/**
 * The shared press recognizer's source, by its path in `alpha/`.
 */
const shared = path.join("pci-modules", "shared", "press.part");

/**
 * The shared press recognizer: the lines each module that drags holds between its markers.
 */
const press = readFileSync(path.join(import.meta.dirname, shared), "utf-8");

/**
 * Each module source as written and with the shared press recognizer between its markers, by its
 * path in `alpha/`.
 */
const filled = sources.map((source) => {
  const written = readFileSync(path.join(import.meta.dirname, source), "utf-8");

  return { source, typed: filledOf(written, press), written } as const;
});

/**
 * Each source that refuses the run, with why.
 */
const refused = [
  ...(press.trim() === "" ||
  !press.endsWith("\n") ||
  press.includes(opening.trim()) ||
  press.includes(closing.trim())
    ? [`${shared} is no recognizer: whole lines, none of them a marker`]
    : []),
  ...filled.flatMap(({ source, typed }) =>
    typed === undefined ? [`${source} holds the markers other than once each, in order`] : [],
  ),
];

if (refused.length > 0) {
  process.stderr.write(
    `${refused.join("; ")}: each marker, \`${opening.trim()}\` and then \`${closing.trim()}\`, is its own line two spaces deep, once. Nothing was written.\n`,
  );
  process.exitCode = 1;
} else {
  const pins = filled.flatMap(({ source, typed, written }) => {
    if (typed === undefined) {
      return [];
    }

    const file = path.join(import.meta.dirname, source);

    if (typed !== written) {
      writeFileSync(file, typed);
    }

    const script = stripTypeScriptTypes(typed);

    writeFileSync(file.replace(regex("\\.ts$", "u"), ".js"), script);

    return [
      [
        path.basename(source, ".ts"),
        `sha256-${createHash("sha256").update(script).digest("base64")}`,
      ] as const,
    ];
  });

  writeFileSync(
    path.join(import.meta.dirname, "pci-module-pins.generated.ts"),
    [
      "/**",
      " * Each Alpha PCI module file's SHA-256, base64, as Subresource Integrity writes it, by the module's",
      " * id. Generated by `generate-pci-modules.ts`; `pci-modules.test.ts` holds every file to it.",
      " *",
      " * @module",
      " */",
      'import type { AlphaPciModuleId } from "#plate/alpha/pci-modules.ts";',
      "",
      "/**",
      " * Each module file's pin, by its id.",
      " */",
      "export const pinned: Readonly<Record<AlphaPciModuleId, string>> = {",
      ...pins.map(([id, pin]) => `  ${JSON.stringify(id)}: ${JSON.stringify(pin)},`),
      "};",
      "",
    ].join("\n"),
  );
}
