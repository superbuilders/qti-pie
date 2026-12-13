/**
 * What a lane must keep consistent in every commit it hands off, checked where the toolchain's
 * landing checks a repository's own consistency: the root's `land:generated` script
 * (`#tools/land-generated.ts`), which `toolchain-land` runs on every landing and qti-pie's `trunk`
 * runs first. Each check here caught nothing until the full test run of 12 December 2026, at the
 * cut's last minute, so each now fails the commit that breaks it:
 *
 * - A checked-in closure digest ({@link heldDigests}) is recomputed from its closure and refused when
 *   stale, and a `*.generated.ts` that exports a digest no entry recomputes is refused, so no
 *   digest can be checked in unheld.
 * - The reading register `docs/spec-readings.md` and pantry's census of it (`readingEntries`,
 *   `#pantry/test/alignment.ts`) name the same readings, each refusal naming the register's line.
 * - The script's `oxfmt --check` covers every file, so every file a merge resolved is held to the
 *   formatter.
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
 * export that is the digest, the closure as committed, the closure recomputed from the checkout,
 * and the command that writes the file again.
 */
interface HeldDigest {
  readonly closureAt: (checkout: string) => Effect.Effect<Closure, unknown>;
  readonly committed: Closure;
  readonly digest: string;
  readonly file: string;
  readonly generate: string;
}

/**
 * Every checked-in closure digest, each recomputed on every landing. A `*.generated.ts` that
 * exports a digest ({@link digestExportsOf}) and is not here is refused
 * ({@link unheldDigestFindings}).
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
 * Whether a character may stand in a JavaScript identifier of the ASCII range.
 *
 * @param character - The character.
 * @returns Whether it may.
 */
const identifierCharacter = (character: string): boolean =>
  (character >= "a" && character <= "z") ||
  (character >= "A" && character <= "Z") ||
  (character >= "0" && character <= "9") ||
  character === "_" ||
  character === "$";

/**
 * The digests a module's source exports: each `export const` whose name ends in `Digest`.
 *
 * @param source - The module's text.
 * @returns The exported names, in source order.
 */
export const digestExportsOf = (source: string): readonly string[] =>
  source.split("\n").flatMap((line) => {
    const declared = line.startsWith("export const ") ? line.slice("export const ".length) : "";
    let end = 0;
    while (end < declared.length && identifierCharacter(declared.charAt(end))) {
      end += 1;
    }

    const name = declared.slice(0, end);

    return name.endsWith("Digest") ? [name] : [];
  });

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
 * The refusals of digests checked in unheld: each export of a digest by a generated module
 * ({@link digestExportsOf}) that no entry of {@link heldDigests} recomputes.
 *
 * @param modules - Each generated module, its path from the root and its text.
 * @param held - The digests the landing recomputes.
 * @returns One refusal per unheld digest.
 */
export const unheldDigestFindings = (
  modules: readonly { readonly file: string; readonly source: string }[],
  held: readonly Pick<HeldDigest, "digest" | "file">[],
): readonly string[] =>
  modules.flatMap(({ file, source }) =>
    digestExportsOf(source)
      .filter((name) => !held.some((entry) => entry.file === file && entry.digest === name))
      .map(
        (name) =>
          `${file}: exports ${name}, a checked-in digest no landing recomputes, so it can go stale unseen. Add it to heldDigests in tools/landing.ts with the closure it hashes and the command that writes it.`,
      ),
  );

/**
 * The refusal of a held digest whose committed closure is not its closure now, naming what moved.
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
  const packages = sameList(entry.committed.packages, now.packages)
    ? []
    : [`its packages are now ${now.packages.join(", ")}`];
  const moved = [
    ...(added.length > 0 ? [`its closure gained ${added.join(", ")}`] : []),
    ...(dropped.length > 0 ? [`its closure lost ${dropped.join(", ")}`] : []),
    ...packages,
  ];
  const stale = !sameList(entry.committed.digest, now.digest);

  return stale || moved.length > 0
    ? [
        `${entry.file}: ${entry.digest} is stale: ${moved.length > 0 ? moved.join("; ") : "a file, lockfile entry or the Node runtime of its closure changed"}. Run ${entry.generate} and commit the file with the change that moved it.`,
      ]
    : [];
};

/**
 * The refusals of the register against the census: a top-level list item that is no reading, a slug
 * named twice, a reading with no census entry and an entry for no reading. Each refusal of the
 * register names its line there, where the reading is written.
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
  const lineOf = (head: (line: string) => boolean): string =>
    `${registerPath}:${String(lines.findIndex(head) + 1)}`;
  const { malformed, readings: stated } = registerOf(register);
  const slugs = stated.map(({ slug }) => slug);
  const held = new Set(slugs);

  return [
    ...(slugs.length === 0 ? [`${registerPath}: holds no reading.`] : []),
    ...malformed.map(
      (item) =>
        `${lineOf((line) => line === item)}: a top-level list item that is no reading. Write it as \`- \`, its slug in backticks inside brackets, then its bold headline, and no number.`,
    ),
    ...slugs
      .filter((slug, at) => slugs.indexOf(slug) !== at)
      .map(
        (slug) =>
          `${registerPath}: reading \`${slug}\` is named twice. Give the newer one a slug of its own.`,
      ),
    ...slugs
      .filter((slug) => !census.has(slug))
      .map(
        (slug) =>
          `${lineOf((line) => line.startsWith(`- [\`${slug}\`]`))}: reading \`${slug}\` has no census entry. Add its status and owner to readingEntries (packages/pantry/src/test/alignment.ts) in the commit that writes the reading.`,
      ),
    ...[...census]
      .filter((slug) => !held.has(slug))
      .map(
        (slug) =>
          `packages/pantry/src/test/alignment.ts: readingEntries holds \`${slug}\`, which ${registerPath} does not state. Remove the entry or restore the reading.`,
      ),
  ];
};

/**
 * Each `*.generated.ts` of the repository's own packages and tools, by path from the root, with its
 * text: vendored repositories and installed packages are not the repository's to hold.
 *
 * @returns The generated modules.
 */
const generatedModules = (): readonly { readonly file: string; readonly source: string }[] =>
  ["packages", "tools"].flatMap((top) =>
    readdirSync(path.join(root, top), { recursive: true, withFileTypes: true })
      .filter(
        (entry) =>
          entry.isFile() &&
          entry.name.endsWith(".generated.ts") &&
          !entry.parentPath
            .split(path.sep)
            .some((part) => part === "node_modules" || part === "work"),
      )
      .map((entry) => {
        const file = path.relative(root, path.join(entry.parentPath, entry.name));

        return { file, source: readFileSync(path.join(root, file), "utf8") };
      }),
  );

/**
 * Every refusal of the landing check on the checkout: held digests recomputed, unheld digests, and
 * the register against the census, in that order.
 */
export const landingFindings = Effect.gen(function* landingFindings() {
  const stale = yield* Effect.forEach(heldDigests, (entry) =>
    Effect.map(entry.closureAt(root), (now) => staleDigestFindings(entry, now)),
  );

  return [
    ...stale.flat(),
    ...unheldDigestFindings(generatedModules(), heldDigests),
    ...censusFindings(
      readFileSync(path.join(root, registerPath), "utf8"),
      new Set(readings.keys()),
    ),
  ];
});
