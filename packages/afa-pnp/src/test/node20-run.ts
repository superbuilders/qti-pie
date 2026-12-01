/**
 * Test support, run in a process of its own after `#afa-pnp/test/strip-node20.ts`: read each
 * document named on the command line, write back every one it accepts, and print each verdict as a
 * line of JSON, so the Node 20 test compares the run with one in a full Node.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import { Effect, Option, Result } from "effect";
import { profileFor } from "#afa-pnp/profile.ts";
import { readPnpDocument } from "#afa-pnp/read.ts";
import { maxTimeWithAdditionalTime } from "#afa-pnp/time.ts";
import { writePnpDocument } from "#afa-pnp/write.ts";

for (const file of process.argv.slice(2)) {
  const read = Effect.runSync(Effect.result(readPnpDocument(readFileSync(file))));
  const line = Result.match(read, {
    onFailure: (error) => ({ message: error.message, rule: error.rule }),
    onSuccess: (document) => ({
      maxTime:
        document._tag === "access-for-all-pnp"
          ? Option.getOrNull(
              maxTimeWithAdditionalTime(3600, document.profile.additionalTestingTime),
            )
          : Option.getOrNull(
              Option.flatMap(
                profileFor(
                  document.file,
                  { sourceSystem: "sis", sourcedId: "1000001" },
                  Option.some("g8ela5678"),
                ),
                (profile) => maxTimeWithAdditionalTime(3600, profile.additionalTestingTime),
              ),
            ),
      written: Result.getOrThrow(writePnpDocument(document)),
    }),
  });

  process.stdout.write(`${JSON.stringify(line)}\n`);
}
