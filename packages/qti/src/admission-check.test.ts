import { readFileSync } from "node:fs";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, Option } from "effect";
import { verdictOf } from "#qti/admission-check.ts";
import { examplesTarball, materializeZip } from "#qti/test/fixtures.ts";
import { processWidth } from "#qti/test/settings.ts";
import { parseVerdicts, verdictsPath } from "#qti/test/verdicts.ts";

layer(NodeServices.layer, { excludeTestServices: true })("the offline admission check", (it) => {
  it.effect(
    "gives each corpus zip the verdict and rules the corpus witness (cli.corpus.db.test.ts) recorded in the committed verdict file",
    () =>
      Effect.gen(function* corpusVerdicts() {
        const tarball = yield* examplesTarball;
        const rows = yield* parseVerdicts(readFileSync(verdictsPath(tarball), "utf-8"));
        const judged = yield* Effect.forEach(
          rows,
          (row) =>
            Effect.map(
              Effect.flatMap(materializeZip(row.file), (zip) => verdictOf(zip, Option.none())),
              (verdict) => ({
                row,
                verdict,
              }),
            ),
          { concurrency: processWidth },
        );

        for (const { row, verdict } of judged) {
          assert.deepStrictEqual(
            verdict.kind === "accepted"
              ? { rules: [], verdict: "accepted" }
              : { rules: verdict.rules, verdict: "refused" },
            { rules: row.rules, verdict: row.verdict },
            row.file,
          );
        }
      }),
  );
});
