/**
 * Crust runs in a browser: in a realm with no `Buffer`, no `process` and no `global`, its entries
 * load and give the bytes they give in Node. The realm is `#tools/crust-realm.ts`'s, a `node:vm`
 * context holding only the web platform's globals, into which the work module
 * (`#tools/crust-workload.ts`) and every module it reaches, crust's and every dependency's, are
 * loaded; the work reads a document, writes it back and canonicalizes it. The oracle is a second
 * implementation: the same work module run in Node, whose bytes the realm's must equal. A Node
 * global one of the modules calls as it loads or runs, planted in crust's decoder, fails the
 * realm's run, so the test is red where crust would be. A name alone is no failure: Effect's Base64
 * reads `Buffer` only where `process.versions.node` is a string (effect 4.1.7,
 * `internal/base64.js`), as it never is in a browser.
 *
 * @module
 */
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { assert, describe, it } from "@effect/vitest";
import { Schema } from "effect";
import { document, work } from "#tools/crust-workload.ts";

/**
 * The realm's runner, by its path.
 */
const realm = fileURLToPath(new URL("crust-realm.ts", import.meta.url));

/**
 * Crust's decoder, by its real path: a module every reading entry loads, where the plant stands.
 */
const decoder = realpathSync(
  fileURLToPath(new URL("../packages/crust/src/decode.ts", import.meta.url)),
);

/**
 * What the realm prints: the work's output, and `typeof` of each Node global, read in the realm.
 */
const Printed = Schema.Struct({
  globals: Schema.Struct({ Buffer: Schema.String, global: Schema.String, process: Schema.String }),
  worked: Schema.Struct({ canonical: Schema.Array(Schema.Number), text: Schema.String }),
});

/**
 * Run the realm, with a plant: lines appended to some modules' sources, by real path.
 *
 * @param plant The plant; none for the tree as it is.
 * @returns The run's exit status, its output and its errors.
 */
const runRealm = (plant: Readonly<Record<string, string>>) =>
  spawnSync(
    process.execPath,
    ["--no-warnings", "--experimental-vm-modules", realm, JSON.stringify(plant)],
    { encoding: "utf-8", maxBuffer: 268_435_456 },
  );

describe("crust's run time", () => {
  it("runs in a realm with no Buffer, no process and no global, giving the bytes it gives in Node", () => {
    const run = runRealm({});

    assert.strictEqual(run.status, 0, run.stderr);
    const printed = Schema.decodeUnknownSync(Printed)(JSON.parse(run.stdout));

    assert.deepStrictEqual(printed.globals, {
      Buffer: "undefined",
      global: "undefined",
      process: "undefined",
    });
    assert.deepStrictEqual(printed.worked, work([...new TextEncoder().encode(document)]));
  });

  it("fails where a module crust loads calls Buffer (the plant)", () => {
    const run = runRealm({ [decoder]: "Buffer.from([0]);" });

    assert.notStrictEqual(run.status, 0, "the planted call loaded");
    assert.include(run.stderr, "ReferenceError: Buffer is not defined");
  });
});
