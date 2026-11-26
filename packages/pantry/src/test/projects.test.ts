/**
 * Pantry's Vitest projects as `vite.config.ts` takes them (`#pantry/test/projects.ts`), held to
 * their rule: every test file of the tree runs in exactly one project; a file that takes Vitest's
 * `vi` runs in a project whose every file has a process of its own, and every other file in a
 * project whose workers share their modules, so the module graph is evaluated once a worker, not
 * once a file. A project that isolates a file that takes no `vi`, or shares the worker of one that
 * does, fails here; so does a reading of `vi`'s import that a declaration's form fools.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { boolean, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect } from "effect";
import { importsVi, testFilesOf, testProjectsOf } from "#pantry/test/projects.ts";

/**
 * The package's folder.
 */
const root = path.join(import.meta.dirname, "..", "..");

/**
 * One import declaration of the box: whether it names `describe` before `vi` and `it` after it,
 * how it names `vi`, from which module, as a type import or not, and on one line or a name a line
 * as the formatter wraps a long one.
 */
interface ImportCase {
  readonly after: boolean;
  readonly before: boolean;
  readonly from: "vitest" | "@effect/vitest" | "effect" | "#pantry/test/vi.ts";
  readonly typeOnly: boolean;
  readonly vi: "absent" | "vi" | "vi as mocks";
  readonly wrapped: boolean;
}

/**
 * Every declaration of the box.
 */
const importCases: Gen<ImportCase> = (source) => ({
  after: source.draw(boolean),
  before: source.draw(boolean),
  from: source.draw(element(["vitest", "@effect/vitest", "effect", "#pantry/test/vi.ts"])),
  typeOnly: source.draw(boolean),
  vi: source.draw(element(["absent", "vi", "vi as mocks"])),
  wrapped: source.draw(boolean),
});

/**
 * A declaration's text, as the formatter writes it, after a line that names `vi` in a comment.
 *
 * @param drawn - The declaration.
 * @returns A module's text.
 */
const textOf = (drawn: ImportCase): string => {
  const names = [
    ...(drawn.before ? ["describe"] : []),
    ...(drawn.vi === "absent" ? [] : [drawn.vi]),
    ...(drawn.after ? ["it"] : []),
  ];
  const list = drawn.wrapped ? `\n  ${names.join(",\n  ")},\n` : ` ${names.join(", ")} `;

  return `// vi.mock is not called here\nimport${drawn.typeOnly ? " type" : ""} {${list}} from "${drawn.from}";\n`;
};

describe("pantry's test projects", () => {
  it("run every file once, each that takes vi in a process of its own and every other in a shared worker", () => {
    const projects = testProjectsOf(root);

    assert.deepStrictEqual(projects.flatMap(({ test }) => test.include).toSorted(), [
      ...testFilesOf(root),
    ]);

    for (const { test } of projects) {
      for (const file of test.include) {
        assert.strictEqual(
          test.isolate,
          importsVi(readFileSync(path.join(root, file), "utf-8")),
          `${file} in ${test.name}`,
        );
      }
    }
  });

  it.effect(
    "reads a module as taking vi exactly where a declaration imports it as a value from Vitest",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every declaration naming describe, vi (bare or renamed) and it or not, from Vitest, @effect/vitest or another module, a type import or not, on one line or wrapped",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"takes vi" | "takes no vi">(["takes vi", "takes no vi"]),
            generator: importCases,
            literal: (drawn) => JSON.stringify(drawn),
            oracle: {
              kind: "specification",
              name: "ECMAScript's import declaration: a named import binds a value unless it is a type import, and Vitest's vi is the export of vitest and @effect/vitest",
            },
            suite: "pantry/test/projects-vi",
          },
          (drawn: ImportCase, c) =>
            Effect.sync(() => {
              const takes =
                drawn.vi !== "absent" &&
                !drawn.typeOnly &&
                (drawn.from === "vitest" || drawn.from === "@effect/vitest");
              c.note(takes ? "takes vi" : "takes no vi");
              assert.strictEqual(importsVi(textOf(drawn)), takes, textOf(drawn));
            }),
        ),
      ),
  );
});
