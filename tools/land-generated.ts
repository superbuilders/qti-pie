/**
 * The root's `land:generated` check (`#tools/landing.ts`): every checked-in closure digest held to
 * its closure, no digest checked in unheld, the reading register held to pantry's census, and
 * `oxfmt --check` over every file. Each refusal is printed, and the formatter runs whatever the
 * others found, so one run reports every failure; it exits 1 when there is any, 0 when there is
 * none.
 *
 * ```sh
 * pnpm run land:generated
 * ```
 *
 * @module
 */
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Effect } from "effect";
import { formatCheck, landingFindings } from "#tools/landing.ts";

NodeRuntime.runMain(
  Effect.gen(function* landGenerated() {
    const findings = yield* landingFindings;

    yield* Effect.forEach(findings, (finding) => Effect.logError(finding), { discard: true });
    const formatted = yield* formatCheck;

    yield* findings.length > 0 || !formatted
      ? Effect.sync(() => {
          process.exitCode = 1;
        })
      : Effect.log(
          "land:generated: every closure digest is current, every reading has its census entry and every file is formatted",
        );
  }).pipe(Effect.provide(NodeServices.layer)),
);
