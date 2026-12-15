/**
 * Write the committed verdict file of the 1EdTech corpus (`packages/qti/verdicts/<corpus>.tsv`)
 * from the offline admission check (`#qti/admission-check.ts` `verdictOf`): the same admission
 * every publish runs, with no database and no lease, since the database judges no markup (B21) and
 * the check's verdict is admission's. Each zip of the pinned tarball is judged as a zip, by its
 * tarball member, and the file is written in its one layout (`renderVerdicts`). `node
 * src/test/verdicts.generate.ts` from `packages/qti`; `admission-check.test.ts` holds the file to
 * the check again on every run.
 *
 * @module
 */
import { writeFileSync } from "node:fs";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Effect } from "effect";
import { verdictOf } from "#qti/admission-check.ts";
import {
  corpusZipsDigest,
  examplesTarball,
  listTarball,
  materializeZip,
  zipsDigestOf,
} from "#qti/test/fixtures.ts";
import { processWidth } from "#qti/test/settings.ts";
import { renderVerdicts, verdictsPath } from "#qti/test/verdicts.ts";
import type { VerdictRow } from "#qti/test/verdicts.ts";

/**
 * Judge every zip of the corpus and write the verdict file.
 *
 * @returns The file's path. Dies where the tarball's zips are not the pinned ones.
 */
export const generateVerdicts = Effect.fn("verdicts.generate")(function* generateVerdicts() {
  const tarball = yield* Effect.orDie(examplesTarball);
  const { members } = yield* listTarball(tarball);
  const zips = members.filter((member) => member.endsWith(".zip"));
  if (zipsDigestOf(zips) !== corpusZipsDigest) {
    return yield* Effect.die(
      new Error(`the tarball ${tarball} holds other zips than the pinned ${corpusZipsDigest}`),
    );
  }

  const rows = yield* Effect.forEach(
    zips,
    (member) =>
      Effect.map(Effect.flatMap(materializeZip(member), verdictOf), (verdict): VerdictRow =>
        verdict.kind === "accepted"
          ? { file: member, rules: [], verdict: "accepted" }
          : { file: member, rules: verdict.rules, verdict: "refused" },
      ),
    { concurrency: processWidth },
  );
  const path = verdictsPath(tarball);
  const text = yield* renderVerdicts(rows);
  yield* Effect.sync(() => writeFileSync(path, text));

  return path;
});

if (import.meta.main) {
  NodeRuntime.runMain(
    generateVerdicts().pipe(
      Effect.flatMap((path) => Effect.logInfo(`wrote ${path}`)),
      Effect.provide(NodeServices.layer),
    ),
  );
}
