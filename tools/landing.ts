/**
 * What a lane must keep consistent in every commit it hands off, checked where the toolchain's
 * landing checks a repository's own consistency: the root's `land:generated` script
 * (`#tools/land-generated.ts`), which `toolchain-land` runs on every landing and qti-pie's `trunk`
 * runs first. Each check here caught nothing until the full test run of 12 December 2026, at the
 * cut's last minute, so each now fails the commit that breaks it:
 *
 * - A checked-in closure digest ({@link heldDigests}) is recomputed from its closure and refused when
 *   stale, and a generated file (`*.generated.*`) that states a digest no entry recomputes is
 *   refused, so no digest can be checked in unheld.
 * - The reading register `docs/spec-readings.md` and pantry's census of it (`readingEntries`,
 *   `#pantry/test/alignment.ts`) name the same readings, each refusal of the register naming its
 *   line there.
 * - `oxfmt --check` covers every file `.oxfmtrc.json` does not ignore, so every file a merge resolved
 *   is held to the formatter, whatever the base of the hand-off ({@link formatCheck}).
 *
 * @module
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { rulesClosureAt } from "@qti-pie/checks/registry.closure.ts";
import { rulesDigest, rulesFiles, rulesPackages } from "@qti-pie/checks/registry.generated.ts";
import { readings } from "@qti-pie/pantry/test/alignment.ts";
import { registerOf } from "@qti-pie/pantry/test/live-readings.ts";
import { Effect } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

/**
 * The repository's root.
 */
export const root = path.resolve(import.meta.dirname, "..");

/**
 * The reading register, by path from the repository's root.
 */
export const registerPath = "docs/spec-readings.md";

/**
 * A closure as its generated file holds it: its files and packages, and its 32-byte hash.
 */
interface Closure {
  readonly digest: readonly number[];
  readonly files: readonly string[];
  readonly packages: readonly string[];
}

/**
 * A checked-in closure digest the landing recomputes: the generated file that holds it and the
 * name it is stated by, the closure as committed, the closure recomputed from the checkout, and the
 * command that writes the file again.
 */
interface HeldDigest {
  readonly closureAt: (checkout: string) => Effect.Effect<Closure, unknown>;
  readonly committed: Closure;
  readonly digest: string;
  readonly file: string;
  readonly generate: string;
}

/**
 * Every checked-in closure digest, each recomputed on every landing. A generated file that states a
 * digest ({@link digestNamesOf}) and is not here is refused ({@link unheldDigestFindings}).
 */
export const heldDigests: readonly HeldDigest[] = [
  {
    closureAt: rulesClosureAt,
    committed: { digest: rulesDigest, files: rulesFiles, packages: rulesPackages },
    digest: "rulesDigest",
    file: "packages/checks/src/registry.generated.ts",
    generate: "pnpm --dir packages/checks run generate",
  },
];

/**
 * Whether a character may stand in a JavaScript identifier or a JSON key of the ASCII range.
 *
 * @param character - The character.
 * @returns Whether it may.
 */
const nameCharacter = (character: string): boolean =>
  (character >= "a" && character <= "z") ||
  (character >= "A" && character <= "Z") ||
  (character >= "0" && character <= "9") ||
  character === "_" ||
  character === "$";

/**
 * The declaration keywords a generated module states an exported binding by.
 */
const exportForms = ["export const ", "export let ", "export var "] as const;

/**
 * The digests a generated file states, each a name whose last six letters spell `digest` in any
 * case: in a module, each binding an `export const`, `let` or `var` opens a line with; in a JSON
 * file, each key.
 *
 * @param source - The file's text.
 * @returns The names, in source order.
 */
export const digestNamesOf = (source: string): readonly string[] =>
  source.split("\n").flatMap((line) => {
    const trimmed = line.trimStart();
    const form = exportForms.find((prefix) => trimmed.startsWith(prefix));
    const declared = form === undefined ? "" : trimmed.slice(form.length);
    let end = 0;
    while (end < declared.length && nameCharacter(declared.charAt(end))) {
      end += 1;
    }

    const keys = trimmed
      .split('"')
      .filter((_, at, parts) => at % 2 === 1 && (parts[at + 1] ?? "").trimStart().startsWith(":"));

    return [declared.slice(0, end), ...keys].filter((name) =>
      name.toLowerCase().endsWith("digest"),
    );
  });

/**
 * The refusals of digests checked in unheld: each digest a generated file states
 * ({@link digestNamesOf}) that no entry of {@link heldDigests} recomputes.
 *
 * @param files - Each generated file, its path from the root and its text.
 * @param held - The digests the landing recomputes.
 * @returns One refusal per unheld digest.
 */
export const unheldDigestFindings = (
  files: readonly { readonly file: string; readonly source: string }[],
  held: readonly Pick<HeldDigest, "digest" | "file">[],
): readonly string[] =>
  files.flatMap(({ file, source }) =>
    [...new Set(digestNamesOf(source))]
      .filter((name) => !held.some((entry) => entry.file === file && entry.digest === name))
      .map(
        (name) =>
          `${file}: states ${name}, a checked-in digest no landing recomputes, so it can go stale unseen. Add it to heldDigests in tools/landing.ts with the closure it hashes and the command that writes it.`,
      ),
  );

/**
 * Whether two lists hold the same elements in the same order.
 *
 * @param left - One list.
 * @param right - The other.
 * @returns Whether they do.
 */
const sameList = <A>(left: readonly A[], right: readonly A[]): boolean =>
  left.length === right.length && left.every((element, at) => element === right[at]);

/**
 * The refusal of a held digest whose committed closure is not its closure now, its files, packages
 * and hash each compared whole, naming what moved.
 *
 * @param entry - The held digest.
 * @param now - Its closure recomputed from the checkout.
 * @returns None when the committed closure is the closure now; else one refusal.
 */
export const staleDigestFindings = (
  entry: Pick<HeldDigest, "committed" | "digest" | "file" | "generate">,
  now: Closure,
): readonly string[] => {
  const added = now.files.filter((file) => !entry.committed.files.includes(file));
  const dropped = entry.committed.files.filter((file) => !now.files.includes(file));
  const moved = [
    ...(added.length > 0 ? [`its closure gained ${added.join(", ")}`] : []),
    ...(dropped.length > 0 ? [`its closure lost ${dropped.join(", ")}`] : []),
    ...(sameList(entry.committed.packages, now.packages)
      ? []
      : [`its packages are now ${now.packages.join(", ")}`]),
  ];
  const current =
    sameList(entry.committed.digest, now.digest) &&
    sameList(entry.committed.files, now.files) &&
    sameList(entry.committed.packages, now.packages);

  return current
    ? []
    : [
        `${entry.file}: ${entry.digest} is stale: ${moved.length > 0 ? moved.join("; ") : "a file, lockfile entry or the Node runtime of its closure changed"}. Run ${entry.generate} and commit the file with the change that moved it.`,
      ];
};

/**
 * The slug a line opens a reading's head with, as the register's reader takes one (`- [`, the slug
 * in backticks, then `] **`), or none.
 *
 * @param line - The line.
 * @returns The slug, or the empty string where the line opens no head.
 */
const headSlugOf = (line: string): string => {
  const close = line.indexOf("`] **", 4);

  return line.startsWith("- [`") && close > 4 ? line.slice(4, close) : "";
};

/**
 * The refusals of the register against the census: a top-level list item that is no reading, a slug
 * named twice, a reading with no census entry and an entry for no reading. Each refusal of the
 * register names its line there, where the reading is written, read in one pass, so a slug named
 * twice is refused at its second line and a reading with no entry at its first.
 *
 * @param register - The register's text.
 * @param census - The slugs pantry's census holds.
 * @returns One refusal per gap.
 */
export const censusFindings = (
  register: string,
  census: ReadonlySet<string>,
): readonly string[] => {
  const lines = register.split("\n");
  const { malformed, readings: stated } = registerOf(register);
  const malformedLeft = [...malformed];
  const at = (line: number): string => `${registerPath}:${String(line + 1)}`;
  const seen = new Set<string>();
  const findings: string[] = [];

  for (const [line, text] of lines.entries()) {
    const slug = headSlugOf(text);
    const unformed = malformedLeft.indexOf(text);

    if (unformed >= 0 && slug === "") {
      malformedLeft.splice(unformed, 1);
      findings.push(
        `${at(line)}: a top-level list item that is no reading. Write it as \`- \`, its slug in backticks inside brackets, then its bold headline, and no number.`,
      );
    } else if (slug !== "" && seen.has(slug)) {
      findings.push(
        `${at(line)}: reading \`${slug}\` is named twice. Give the newer one a slug of its own.`,
      );
    } else if (slug !== "") {
      seen.add(slug);
      if (!census.has(slug)) {
        findings.push(
          `${at(line)}: reading \`${slug}\` has no census entry. Add its status and owner to readingEntries (packages/pantry/src/test/alignment.ts) in the commit that writes the reading.`,
        );
      }
    }
  }

  const held = new Set(stated.map(({ slug }) => slug));

  return [
    ...(stated.length === 0 ? [`${registerPath}: holds no reading.`] : []),
    ...findings,
    ...[...census]
      .filter((slug) => !held.has(slug))
      .map(
        (slug) =>
          `packages/pantry/src/test/alignment.ts: readingEntries holds \`${slug}\`, which ${registerPath} does not state. Remove the entry or restore the reading.`,
      ),
  ];
};

/**
 * The folders of the repository that hold its own files, by path from the root: vendored
 * repositories, installed packages and scratch are not the repository's to hold.
 */
const ownTops = ["packages", "suites", "tools"] as const;

/**
 * The folder names a walk of the repository's own files never enters.
 */
const prunedFolders: ReadonlySet<string> = new Set(["node_modules", "work"]);

/**
 * Each generated file (`*.generated.*`) under a folder, by path from the root, with its text: the
 * walk enters no installed package and no scratch folder, judged by the path below the root alone.
 *
 * @param folder - The folder, by path from the root.
 * @returns The generated files.
 */
const generatedFilesUnder = (
  folder: string,
): readonly { readonly file: string; readonly source: string }[] =>
  readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(folder, entry.name);

    return entry.isDirectory() && !prunedFolders.has(entry.name)
      ? generatedFilesUnder(file)
      : entry.isFile() && entry.name.includes(".generated.")
        ? [{ file, source: readFileSync(path.join(root, file), "utf8") }]
        : [];
  });

/**
 * Every refusal of the landing check on the checkout but the formatter's: held digests recomputed,
 * unheld digests, and the register against the census, in that order.
 */
export const landingFindings = Effect.gen(function* landingFindings() {
  const stale = yield* Effect.forEach(heldDigests, (entry) =>
    Effect.map(entry.closureAt(root), (now) => staleDigestFindings(entry, now)),
  );

  return [
    ...stale.flat(),
    ...unheldDigestFindings(ownTops.flatMap(generatedFilesUnder), heldDigests),
    ...censusFindings(
      readFileSync(path.join(root, registerPath), "utf8"),
      new Set(readings.keys()),
    ),
  ];
});

/**
 * `oxfmt --check` at the root over every file, as the repository's formatter configuration
 * (`.oxfmtrc.json`) states which it formats; it prints the files it would rewrite.
 *
 * @returns Whether every file is formatted.
 */
export const formatCheck = Effect.scoped(
  Effect.gen(function* formatCheck() {
    const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
    const handle = yield* spawner.spawn(
      ChildProcess.make(
        path.join(root, "node_modules", ".bin", "oxfmt"),
        ["--check", "--disable-nested-config"],
        { cwd: root, stderr: "inherit", stdin: "ignore", stdout: "inherit" },
      ),
    );

    return (yield* handle.exitCode) === 0;
  }),
);
