/**
 * The readers `#tools/module-graph.ts` builds its walks from, each held to what its documentation
 * states over sources drawn to reach every form it names:
 *
 * - `repeatedKeysOf` names a key a JSON text repeats once for each object it repeats it in, however
 *   often it is written there;
 * - `packagesLoaded` names a Node built-in by its own specifier, a subpath of one
 *   (`node:fs/promises`) among them;
 * - `linesNaming` finds an identifier wherever a module names it, a member read by a written string
 *   (`globalThis["Buffer"]`) among them, on the line it stands on;
 * - A walk follows every load a module's code makes at run time, `module.require`,
 *   `process.getBuiltinModule` and `createRequire(…)(…)` among them, and reads as unreadable what
 *   it cannot follow: `export import x = require(…)`, a `require` function the code keeps, and a
 *   specifier the code computes.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { hostClosure, linesNaming, packagesLoaded, repeatedKeysOf } from "#tools/module-graph.ts";

/**
 * How often a drawn object writes its key, by the feature a case notes.
 */
const writings = { "four times": 4, once: 1, thrice: 3, twice: 2 } as const;

/**
 * The features of how often a key is written.
 */
const timesWritten = ["once", "twice", "thrice", "four times"] as const;

/**
 * An object's text that writes one key a number of times, each with its own value.
 *
 * @param key The key.
 * @param times How often it is written.
 * @param after The text of the properties after them.
 * @returns The object's text.
 */
const objectWriting = (key: string, times: number, after: string): string =>
  `{${[
    ...Array.from({ length: times }, (_, index) => `${JSON.stringify(key)}:${index}`),
    after,
  ].join(",")}}`;

/**
 * Node built-ins as a module may write them, each by how it is written.
 */
const builtins = {
  "a bare built-in": "fs",
  "a bare subpath": "fs/promises",
  "a prefixed built-in": "node:fs",
  "a prefixed subpath": "node:fs/promises",
  "a prefixed subpath of another": "node:util/types",
} as const;

/**
 * The forms a built-in's specifier takes.
 */
const builtinForms = [
  "a bare built-in",
  "a bare subpath",
  "a prefixed built-in",
  "a prefixed subpath",
  "a prefixed subpath of another",
] as const;

/**
 * Lines that name `Buffer` once each, by how they name it, and one that names it nowhere.
 */
const namings = {
  "a member": 'globalThis.Buffer.from("");',
  "a member by a string": 'globalThis["Buffer"].from("");',
  "a member by a template": 'globalThis[`Buffer`].from("");',
  "a reference": 'Buffer.from("");',
  "an optional member by a string": 'globalThis?.["Buffer"]?.from("");',
  "no naming": 'globalThis["Buff"]?.from("");',
} as const;

/**
 * The ways a line names `Buffer`, or does not.
 */
const namingForms = [
  "a reference",
  "a member",
  "a member by a string",
  "a member by a template",
  "an optional member by a string",
  "no naming",
] as const;

/**
 * The lines a planted line stands below.
 */
const leadingLines = ["none", "one", "two"] as const;

/**
 * How many lines a planted line stands below, by the feature a case notes.
 */
const leadings = { none: 0, one: 1, two: 2 } as const;

/**
 * Lines that load Node's buffer at run time, by how they load it: each a load the walk follows, or
 * one it cannot, and so reads as unreadable.
 */
const runTimeLoads = {
  "a computed built-in": { line: "process.getBuiltinModule(name);", read: "unreadable" },
  "a kept require function": {
    line: "const load = createRequire(import.meta.url);",
    read: "unreadable",
  },
  "an exported import of require": {
    line: 'export import buffer = require("node:buffer");',
    read: "unreadable",
  },
  "an import of require": { line: 'import buffer = require("node:buffer");', read: "unreadable" },
  "createRequire invoked": {
    line: 'createRequire(import.meta.url)("node:buffer");',
    read: "followed",
  },
  "module.require": { line: 'module.require("node:buffer");', read: "followed" },
  "process.getBuiltinModule": {
    line: 'process.getBuiltinModule("node:buffer");',
    read: "followed",
  },
  require: { line: 'require("node:buffer");', read: "followed" },
} as const;

/**
 * The ways a line loads a module at run time.
 */
const runTimeForms = [
  "require",
  "module.require",
  "process.getBuiltinModule",
  "createRequire invoked",
  "a kept require function",
  "an import of require",
  "an exported import of require",
  "a computed built-in",
] as const;

describe("a JSON text's repeated keys", () => {
  it.effect("are each named once per object they are repeated in", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "an object writing one key once to four times, around an object writing another once to four times",
          caseHang: Duration.seconds(60),
          coverage: requiredInSpace<(typeof timesWritten)[number]>(timesWritten),
          generator: (source) => ({
            inner: source.draw(element(timesWritten)),
            outer: source.draw(element(timesWritten)),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "repeatedKeysOf's documentation: each repeated key, once per object it is repeated in",
          },
          suite: "tools/module-reading/repeated-keys",
        },
        ({ inner, outer }, c) =>
          Effect.sync(() => {
            const text = objectWriting(
              "a",
              writings[outer],
              `"b":${objectWriting("c", writings[inner], '"d":0')}`,
            );

            c.note(outer);
            c.note(inner);
            assert.deepStrictEqual(repeatedKeysOf(text), {
              kind: "read",
              repeated: [
                ...(writings[outer] > 1 ? ["a"] : []),
                ...(writings[inner] > 1 ? ["c"] : []),
              ],
            });
          }),
      ),
    ),
  );
});

describe("the packages a module loads", () => {
  it.effect("name a Node built-in by its own specifier, a subpath of one among them", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "a module that imports one Node built-in, bare or prefixed, whole or by a subpath",
          caseHang: Duration.seconds(60),
          coverage: requiredInSpace<(typeof builtinForms)[number]>(builtinForms),
          generator: (source) => ({ form: source.draw(element(builtinForms)) }),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "the walk's naming of a package (packageNameOf's documentation): a Node built-in by its own specifier",
          },
          suite: "tools/module-reading/builtins",
        },
        ({ form }, c) =>
          Effect.sync(() => {
            const specifier = builtins[form];

            c.note(form);
            assert.deepStrictEqual(
              packagesLoaded(new Map([["src/planted.ts", `import "${specifier}";\n`]]), [
                "src/planted.ts",
              ]),
              [specifier],
            );
          }),
      ),
    ),
  );
});

describe("the lines a module names an identifier on", () => {
  it.effect("are each line it names it on, a member read by a written string among them", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "one line naming Buffer as a reference, a member, a member by a string or a template, or not at all, below up to two others",
          caseHang: Duration.seconds(60),
          coverage: requiredInSpace<(typeof namingForms)[number]>(namingForms),
          generator: (source) => ({
            form: source.draw(element(namingForms)),
            leading: source.draw(element(leadingLines)),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "linesNaming's documentation: a reference, a binding, a property's or a member's name, a member read by a written string included",
          },
          suite: "tools/module-reading/lines-naming",
        },
        ({ form, leading }, c) =>
          Effect.sync(() => {
            const above = Array.from({ length: leadings[leading] }, () => "export {};\n").join("");

            c.note(form);
            assert.deepStrictEqual(
              linesNaming("module.js", `${above}${namings[form]}\n`, "Buffer"),
              form === "no naming" ? [] : [leadings[leading] + 1],
            );
          }),
      ),
    ),
  );
});

describe("a walk of a module's run-time loads", () => {
  it.effect(
    "follows every load of a written specifier and reads as unreadable one it cannot follow",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "one module whose one line loads Node's buffer by require, module.require, process.getBuiltinModule or createRequire, or holds a load the walk cannot follow",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<(typeof runTimeForms)[number]>(runTimeForms),
            generator: (source) => ({ form: source.draw(element(runTimeForms)) }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "Node's documentation of a module's loads at run time (require, module.require, process.getBuiltinModule, module.createRequire), and the reader's: a load it cannot follow is unreadable, never skipped",
            },
            suite: "tools/module-reading/run-time-loads",
          },
          ({ form }, c) =>
            Effect.sync(() => {
              const { line, read } = runTimeLoads[form];
              const closure = hostClosure(
                new Map([["src/planted.ts", `${line}\n`]]),
                ["src/planted.ts"],
                "server",
              );

              c.note(form);
              assert.deepStrictEqual(
                { outside: closure.outside, unreadable: closure.unreadable },
                read === "followed"
                  ? {
                      outside: [{ module: "src/planted.ts", specifier: "node:buffer" }],
                      unreadable: [],
                    }
                  : { outside: [], unreadable: [{ line: 1, module: "src/planted.ts" }] },
              );
            }),
        ),
      ),
  );
});
