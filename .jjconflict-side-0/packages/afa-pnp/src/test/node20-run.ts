/**
 * Test support, run in a process of its own after `#afa-pnp/test/strip-node20.ts`: read each
 * document named on the command line, write back every one it accepts, read the supports it asks
 * for through their JSON form, and print each verdict as a line of JSON, so the Node 20 test
 * compares the run with one in a full Node.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import { Effect, Option, Result } from "effect";
import type { AccessForAllPnp } from "#afa-pnp/model.ts";
import { profileFor } from "#afa-pnp/profile.ts";
import { readPnpDocument } from "#afa-pnp/read.ts";
import { pnpSupportsFromJson, pnpSupportsJson, pnpSupportsOf } from "#afa-pnp/supports.ts";
import { maxTimeWithAdditionalTime } from "#afa-pnp/time.ts";
import { writePnpDocument } from "#afa-pnp/write.ts";

/**
 * The supports a profile asks for, as their JSON form, decoded back to check the round trip.
 *
 * @param profile The profile.
 * @returns The supports' JSON form.
 */
const supportsJson = (profile: AccessForAllPnp) => {
  const json = pnpSupportsJson(pnpSupportsOf(profile));

  Result.getOrThrow(pnpSupportsFromJson(JSON.parse(JSON.stringify(json))));

  return json;
};

for (const file of process.argv.slice(2)) {
  const read = Effect.runSync(Effect.result(readPnpDocument(readFileSync(file))));
  const line = Result.match(read, {
    onFailure: (error) => ({ message: error.message, rule: error.rule }),
    onSuccess: (document) => {
      const profile =
        document._tag === "access-for-all-pnp"
          ? Option.some(document.profile)
          : profileFor(
              document.file,
              { sourceSystem: "sis", sourcedId: "1000001" },
              Option.some("g8ela5678"),
            );
      const supports = Option.map(profile, pnpSupportsOf);

      return {
        maxTime: Option.getOrNull(
          Option.flatMap(supports, (held) =>
            maxTimeWithAdditionalTime(3600, held.additionalTestingTime),
          ),
        ),
        supports: Option.getOrNull(Option.map(profile, supportsJson)),
        written: Result.getOrThrow(writePnpDocument(document)),
      };
    },
  });

  process.stdout.write(`${JSON.stringify(line)}\n`);
}
