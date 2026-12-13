/**
 * The root's `land:generated` check (`#tools/landing.ts`): every checked-in closure digest held to
 * its closure, no digest checked in unheld, and the reading register held to pantry's census. It
 * prints each refusal on its own line and exits 1 when there is any, 0 when there is none; the
 * script then runs `oxfmt --check` over every file.
 *
 * ```sh
 * pnpm run land:generated
 * ```
 *
 * @module
 */
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import { Effect } from "effect";
import { landingFindings } from "#tools/landing.ts";

NodeRuntime.runMain(
  Effect.gen(function* landGenerated() {
    const findings = yield* landingFindings;

    yield* Effect.forEach(findings, (finding) => Effect.logError(finding), { discard: true });
    yield* findings.length > 0
      ? Effect.sync(() => {
          process.exitCode = 1;
        })
      : Effect.log(
          "land:generated: every closure digest is current and every reading has its census entry",
        );
  }),
);
