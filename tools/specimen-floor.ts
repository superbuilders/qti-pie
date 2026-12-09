/**
 * Write specimen's floor (`floorCases`, the cases the admission run admits) as one QTI content
 * package, for the operator to publish to the QTI database as the package the QTI app's lab plays
 * and grades through the database (grading proposal, Decision 7: one path, no dry review):
 *
 * ```sh
 * node packages/qti-pie/tools/specimen-floor.ts <folder>
 * pnpm db qti publish <folder> specimen-floor
 * ```
 *
 * Each case's item sits at `floorPathOf`'s path, `items/` and the SHA-256 of its XML, and every
 * file the items name is a placeholder of its kind, as an admission package's are
 * (`writePackageOf`). Two cases of one XML are one item. The package is the floor as the generator
 * draws it now, so a change to the generator is published again under the same name.
 *
 * The command line is read once, before anything is written: one argument, a folder named by a
 * non-empty path. Any other is refused ({@link UsageRefused}), its message logged and the exit code
 * 2, and nothing is written.
 *
 * @module
 */
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { writePackageOf } from "@qti-pie/pantry/package/admission.ts";
import type { AdmissionDocument } from "@qti-pie/pantry/package/admission.ts";
import { floorItems } from "@qti-pie/specimen/floor";
import { Array as Arr, Effect, Result, Option, Schema } from "effect";

/**
 * What repairs each way the command line is refused.
 */
const usageRepairs = {
  count: "Name one folder: node tools/specimen-floor.ts <folder>.",
  empty: "Name the folder by a non-empty path: node tools/specimen-floor.ts <folder>.",
} as const;

/**
 * The command line refused: not one argument (`count`), or the one an empty path (`empty`).
 */
class UsageRefused extends Schema.TaggedError<UsageRefused>()("UsageRefused", {
  detail: Schema.String,
  rule: Schema.Literals(["count", "empty"]),
}) {
  /**
   * What the command takes, what it was given, and the repair.
   */
  override get message(): string {
    return `specimen-floor.ts takes one argument, the folder it writes the package to, and ${this.detail}. ${usageRepairs[this.rule]}`;
  }
}

/**
 * The folder the package is written to, read once from the command's arguments.
 *
 * @param argv - The arguments after the script.
 * @returns The folder; refused where there is not exactly one, or it is empty.
 */
const folderOf = (argv: readonly string[]): Result.Result<string, UsageRefused> =>
  Arr.match(argv, {
    onEmpty: () => Result.fail(new UsageRefused({ detail: "none was given", rule: "count" })),
    onNonEmpty: ([folder, ...more]) => {
      if (Arr.isReadonlyArrayNonEmpty(more)) {
        return Result.fail(
          new UsageRefused({ detail: `${String(argv.length)} were given`, rule: "count" }),
        );
      }

      return folder === ""
        ? Result.fail(new UsageRefused({ detail: "the one given is empty", rule: "empty" }))
        : Result.succeed(folder);
    },
  });

/**
 * The floor's items, as the package's documents.
 */
const documents = Arr.map(floorItems, ({ path, xml }): AdmissionDocument => ({
  at: path,
  bytes: new TextEncoder().encode(xml),
  folder: Option.none(),
}));

NodeRuntime.runMain(
  Result.match(folderOf(process.argv.slice(2)), {
    onFailure: (refused) =>
      Effect.andThen(
        Effect.logError(refused.message),
        Effect.sync(() => {
          process.exitCode = 2;
        }),
      ),
    onSuccess: (out) =>
      writePackageOf(out, documents).pipe(
        Effect.andThen(Effect.log(`specimen's floor: ${String(documents.length)} items in ${out}`)),
        Effect.provide(NodeServices.layer),
      ),
  }),
);
