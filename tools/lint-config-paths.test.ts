/**
 * Every path qti-pie's lint configuration writes is one the repository holds. A string
 * `oxlint.config.ts` writes, a literal or a template with no substitution, whose first segment is a
 * folder of the repository's root, is a path: one ending in a slash names a directory, a glob (one
 * holding `*`, `?`, `[` or `{`) matches at least one path, and any other names a file. A path
 * renamed or removed would otherwise leave the restriction, the exception or the option that names
 * it naming nothing, and lint on as if it held.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { globSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { Array as Arr, Duration, Effect, Formatter, Predicate } from "effect";
import { parseSync, Visitor } from "oxc-parser";

/**
 * The repository's root, from which the configuration writes every path.
 */
const root = path.resolve(import.meta.dirname, "..");

/**
 * The kinds of path the configuration writes, by how it writes one.
 */
const pathKinds = ["a directory", "a file", "a glob"] as const;

/**
 * A kind of path the configuration writes.
 */
type PathKind = (typeof pathKinds)[number];

/**
 * A character only a glob writes.
 */
const globCharacter = regex("[*?\\[{]", "u");

/**
 * Read the kind of path a written path is: a glob where it writes a glob's character, a directory
 * where it ends in a slash, a file otherwise.
 *
 * @param written The path, as the configuration writes it.
 * @returns Its kind.
 */
const kindOf = (written: string): PathKind => {
  if (globCharacter.test(written)) {
    return "a glob";
  }

  return written.endsWith("/") ? "a directory" : "a file";
};

/**
 * Read what the repository holds at a written path: for a glob, a glob where it matches some path;
 * for any other, a directory or a file there; nothing otherwise.
 *
 * @param written The path, as the configuration writes it.
 * @returns What is there.
 */
const heldAt = (written: string): PathKind | "nothing" => {
  if (kindOf(written) === "a glob") {
    return globSync(written, { cwd: root }).length > 0 ? "a glob" : "nothing";
  }

  const entry = statSync(path.join(root, written), { throwIfNoEntry: false });

  if (entry?.isDirectory() === true) {
    return "a directory";
  }

  return entry?.isFile() === true ? "a file" : "nothing";
};

/**
 * Read the paths the configuration writes: each string it writes whose first segment is a folder
 * of the repository's root, once, in the order it first writes it.
 *
 * @returns The paths.
 */
const writtenPaths = (): readonly string[] => {
  const folders = new Set(
    readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name),
  );
  const config = "oxlint.config.ts";
  const { program } = parseSync(config, readFileSync(path.join(root, config), "utf-8"));
  const written: string[] = [];
  const keep = (text: string): void => {
    if (text.includes("/") && folders.has(text.slice(0, text.indexOf("/")))) {
      written.push(text);
    }
  };

  new Visitor({
    Literal(node) {
      if (typeof node.value === "string") {
        keep(node.value);
      }
    },
    TemplateLiteral(node) {
      const [quasi] = node.quasis;

      if (
        node.expressions.length === 0 &&
        quasi !== undefined &&
        Predicate.isString(quasi.value.cooked)
      ) {
        keep(quasi.value.cooked);
      }
    },
  }).visit(program);

  return [...new Set(written)];
};

describe("the lint configuration's paths", () => {
  it.effect(
    "each name a file, a directory or, as a glob, some path the repository holds",
    (ctx) => {
      const paths = writtenPaths();

      if (!Arr.isReadonlyArrayNonEmpty(paths)) {
        return Effect.sync(() => {
          assert.fail(
            "oxlint.config.ts writes no path of the repository's, so there is none to hold",
          );
        });
      }

      return searched(
        ctx,
        exhaust(
          {
            box: "every path oxlint.config.ts writes, a file's, a directory's or a glob",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<PathKind>(pathKinds),
            generator: (source) => ({ written: source.draw(element(paths)) }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the file system: what the repository holds at each path, by the kind of path it is written as",
            },
            suite: "tools/lint-config-paths",
          },
          ({ written }, c) =>
            Effect.sync(() => {
              c.note(kindOf(written));
              assert.strictEqual(heldAt(written), kindOf(written), written);
            }),
        ),
      );
    },
  );
});
