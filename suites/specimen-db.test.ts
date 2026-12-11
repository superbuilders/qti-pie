/**
 * Specimen's generator against the database: every case `everyCase` draws, a rotating stream to its
 * bound, written as a one-document package and imported through pantry's importer, is admitted, and
 * plate opens the admitted item. Plate grades nothing: whether the case's response scores as it
 * predicts is the QTI database grader's to say, through the ledger's answer statement (edullm's
 * `packages/data/qti-database/src/specimen-scores.db.test.ts`). Each package is judged through
 * pantry's one admission policy (`admitPackage`): at full width, and a write that met a concurrent
 * one again alone, so contention is never a verdict. A refusal is then a defect of the generator,
 * which drew invalid QTI 3.0.1, and fails with the case's `TEST_SEED` and `TEST_REPLAY`; a failure
 * that recurs alone (`Unjudged`) is the database's, and fails the case too.
 *
 * Each run imports under names of its own (`run`), so a `TEST_REPLAY` imports afresh rather than
 * meeting the package an earlier run stored, and the run's scratch packages are deleted when it
 * ends.
 *
 * It runs on the run's own database, pantry's installation created and migrated in it before the
 * file opens and dropped when the run ends (`@qti-pie/pantry/test/database-setup.ts`), and named
 * by `QTI_PIE_PG_*` as pantry's command line reads them; once per landing that touches specimen,
 * pantry's laws or plate (`pnpm run test:specimen-db`), never in the free runs. The free suites
 * draw only among the floor's cases, which the admission run admits ahead
 * (`packages/specimen/src/floor.ts`).
 *
 * @module
 */
import { createHash, randomBytes } from "node:crypto";
import { availableParallelism } from "node:os";
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { ImportLive, uploaderDb } from "@qti-pie/pantry/db/layer.ts";
import { writeAdmissionPackage } from "@qti-pie/pantry/package/admission.ts";
import { admitPackage } from "@qti-pie/pantry/test/admission.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { localMediaStore } from "@qti-pie/pantry/package/media.ts";
import { StoredName } from "@qti-pie/pantry/qti/limits.ts";
import { openAdmitted, unsupportedFeatures } from "@qti-pie/plate";
import { everyCase } from "@qti-pie/specimen/specimen";
import { Effect, FileSystem, Formatter, Layer, Option } from "effect";

/**
 * This run's own token, in every package name it imports under, so no run, a replay included,
 * meets a package an earlier run stored.
 */
const run = randomBytes(6).toString("hex");

/**
 * The layer the importer runs on: the uploader application's database and the local media store.
 */
const importer = localMediaStore.pipe(
  Layer.provideMerge(ImportLive),
  Layer.provideMerge(NodeServices.layer),
);

layer(importer, { excludeTestServices: true })(
  "specimen's generator against the database",
  (it) => {
    it.effect(
      "every case it draws is admitted, and plate opens it: a rotating stream to its bound beside the witnesses",
      (ctx) =>
        Effect.scoped(
          Effect.gen(function* againstTheDatabase() {
            const db = yield* uploaderDb;
            const fs = yield* FileSystem.FileSystem;
            const scratch = yield* fs.makeTempDirectoryScoped({ prefix: "specimen-db-" });

            return yield* searched(
              ctx,
              explore(
                {
                  caseHang: "120 seconds",
                  concurrency: availableParallelism(),
                  /**
                   * The free suites' floor reaches every kind; this search is the rotating sample.
                   */
                  coverage: noCoverage,
                  draw: drawn(everyCase),
                  floor: 50,
                  kept: [],
                  literal: Formatter.format,
                  oracle: {
                    kind: "universal",
                    name: "pantry's admission, then plate's open",
                  },
                  shrink: completeShrink,
                  steerEvery: 16,
                  suite: "specimen/database",
                },
                (held) =>
                  Effect.gen(function* admitsAndOpens() {
                    const bytes = new TextEncoder().encode(held.item.xml);
                    const digest = createHash("sha256").update(bytes).digest("hex");
                    const folder = path.join(scratch, digest);

                    yield* writeAdmissionPackage(folder, {
                      at: held.item.location,
                      bytes,
                      folder: Option.none(),
                    });

                    const name = StoredName.make(`sp-${run}-${digest}`);
                    const verdict = yield* admitPackage(db.workload, folder, name);

                    assert.deepStrictEqual(verdict, { _tag: "Admitted", name });

                    const opened = yield* openAdmitted(held.item.location, bytes);

                    assert.strictEqual(opened.kind, "item");
                    assert.deepStrictEqual(unsupportedFeatures(opened), []);
                  }).pipe(bounded),
              ),
            );
          }),
        ),
    );
  },
);
