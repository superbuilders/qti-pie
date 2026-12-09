/**
 * The verdict cache (`verdict-cache.ts`) over a slot of its own, its validator a run written here
 * whose report names the batch it judged.
 *
 * Oracle: the cache's contract, that a kept report reads back as the report the validator would
 * write for this run: naming this run's batch file, wherever an earlier run wrote the same batch;
 * and that a run's clearing of its slot leaves a report another run is still writing.
 */
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, FileSystem } from "effect";
import { cachedReport, keepOnly } from "#pantry/test/gen/verdict-cache.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";

layer(NodeServices.layer, { excludeTestServices: true })("the verdict cache", (it) => {
  it.effect("reads a kept report back naming the batch file of the run that reads it", () =>
    Effect.scoped(
      Effect.gen(function* renamed() {
        const root = yield* scratchDirectory("verdict-cache-");
        const slot = `${root}/slot`;
        const runOver = (batch: string) =>
          Effect.succeed({
            code: 3,
            report: `${batch}:2: element e: not valid\n${batch} fails to validate\n`,
          });
        const first = { batch: `${root}/one/batch-0.xml`, folder: `${root}/one` };
        const second = { batch: `${root}/two/batch-3.xml`, folder: `${root}/two` };

        yield* cachedReport(slot, "key", first, runOver(first.batch));
        const read = yield* cachedReport(
          slot,
          "key",
          second,
          Effect.die("a kept report is read, not run again"),
        );

        assert.deepStrictEqual(read, yield* runOver(second.batch));
      }),
    ),
  );

  it.effect("leaves a report another run is still writing", () =>
    Effect.scoped(
      Effect.gen(function* writing() {
        const fs = yield* FileSystem.FileSystem;
        const slot = yield* scratchDirectory("verdict-cache-");
        yield* fs.writeFileString(`${slot}/old.json`, "{}");
        yield* fs.writeFileString(`${slot}/new.json.1.2.tmp`, "{");

        assertThat(yield* keepOnly(slot, []), setOf(["old.json"]));
        assertThat(yield* fs.readDirectory(slot), setOf(["new.json.1.2.tmp"]));
      }),
    ),
  );
});
