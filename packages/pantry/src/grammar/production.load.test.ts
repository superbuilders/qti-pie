/**
 * The budget of loading production's stored grammar (`#pantry/grammar/production.ts`) in a fresh
 * process. Its bound is reading the data, linear in the text: Node's JSON loader parses the stored
 * text once, the decoder (`#pantry/grammar/stored.ts`) builds the data's objects once more, about
 * a parse's work again, and the modules that hold the decoder and the views compile, under a
 * parse more; every index and view is built on its first read, which a load makes none of. So the
 * bound is two to three parses of the text, and the load is held to a multiple of one `JSON.parse`
 * of the same text measured in the same process, which the machine's load slows as much as the
 * load: the ratio, not a time, is the budget, and it holds at any load average.
 *
 * Measured on metis-box at load average ~190 (2026-12-09, lane PANTRY-LOAD), ten fresh processes:
 * the load took 2.9 to 5.0 parses of its text (one parse 13 to 15 ms of the main thread's user CPU,
 * the load 41 to 69 ms), where composing the grammar at load, which this module replaced, took 33
 * to 36 (390 to 420 ms, four processes), and building every index at load took 4.2 to 5.4 before
 * the indexes were built on first read. The budget is 6 parses: the measured worst with a fifth
 * again its margin, which an index or a derivation at load breaks.
 *
 * Each process warms Node's TypeScript loader and Effect first, which every process that reads
 * the grammar has already loaded, so the load counts only the stored grammar's own modules and
 * data. CPU is the main thread's user time (`process.threadCpuUsage`, brought up to date by
 * `process.cpuUsage` as the testing library reads it), which counts no other thread's work.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, layer } from "@effect/vitest";
import { Effect, Schema, Stream } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import { fileURLToPath } from "node:url";
import { generatedFile } from "#pantry/grammar/production.generate.ts";

/**
 * The most parses of its stored text the stored grammar's load may cost.
 */
const parsesBudget = 6;

/**
 * The package's folder, where `#pantry/*` resolves.
 */
const packageRoot = fileURLToPath(new URL("../../", import.meta.url));

/**
 * The child's program: warm the loader and Effect, time one parse of the stored text, then the
 * import, each in the main thread's user CPU, and print both in milliseconds.
 */
const program = `
import { readFileSync } from "node:fs";
await import("effect");
await import("#pantry/grammar/admission.ts");
const work = () => { process.cpuUsage(); return process.threadCpuUsage().user / 1000; };
const text = readFileSync(${JSON.stringify(fileURLToPath(generatedFile))}, "utf8");
const parseFrom = work();
JSON.parse(text);
const parse = work() - parseFrom;
const loadFrom = work();
await import("#pantry/grammar/production.ts");
const load = work() - loadFrom;
console.log(JSON.stringify({ load, parse }));
`;

/**
 * What the child prints.
 */
const Reading = Schema.fromJsonString(Schema.Struct({ load: Schema.Number, parse: Schema.Number }));

/**
 * Load the stored grammar in a fresh Node process.
 */
const coldLoad = Effect.gen(function* coldLoad() {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;

  return yield* Effect.scoped(
    Effect.gen(function* read() {
      const handle = yield* spawner.spawn(
        ChildProcess.make(process.execPath, ["--input-type=module", "--eval", program], {
          cwd: packageRoot,
          stdin: "ignore",
        }),
      );
      const { code, stderr, stdout } = yield* Effect.all(
        {
          code: handle.exitCode,
          stderr: Stream.mkString(Stream.decodeText(handle.stderr)),
          stdout: Stream.mkString(Stream.decodeText(handle.stdout)),
        },
        { concurrency: "unbounded" },
      );
      assert.strictEqual(code, 0, stderr);

      return yield* Schema.decodeUnknownEffect(Reading)(stdout.trim());
    }),
  );
});

layer(NodeServices.layer)("production's stored grammar", (it) => {
  describe("in a fresh process", () => {
    it.effect(`loads within ${String(parsesBudget)} parses of its stored text`, () =>
      Effect.gen(function* withinBudget() {
        const { load, parse } = yield* coldLoad;

        assert.isAtMost(
          load / parse,
          parsesBudget,
          `the stored grammar's load took ${load.toFixed(1)} ms of user CPU, ${(load / parse).toFixed(1)} parses of its text (one parse ${parse.toFixed(1)} ms), past its budget of ${String(parsesBudget)}: something derives at load what the stored text should hold.`,
        );
      }),
    );
  });
});
